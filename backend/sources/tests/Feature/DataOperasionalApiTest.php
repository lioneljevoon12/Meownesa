<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Kucing;
use App\Models\PemberianMakan;
use App\Models\RiwayatKesehatan;
use App\Models\RiwayatStatusKucing;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\Concerns\MembuatDataKucing;
use Tests\Concerns\MembuatPengajuan;
use Tests\TestCase;

/**
 * dev-backend-18: data operasional - petugas pencatat feeding, jatuh tempo tindakan kesehatan, profil kucing,
 * serta penandaan status (Almarhum/Hilang) beserta riwayatnya. Waktu dibekukan 26 Nov 2026 10.00 WIB.
 */
class DataOperasionalApiTest extends TestCase
{
    use InteractsWithApiAuth, MembuatDataKucing, MembuatPengajuan, RefreshDatabase;

    /** @var array<string, string> */
    private array $token = [];

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::create(2026, 11, 26, 10, 0, 0, 'Asia/Jakarta'));
        $this->siapkanWilayah();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function admin(string $email = 'petugas@uji.test'): array
    {
        $this->token[$email] ??= $this->tokenFor($this->makeUser('admin', 'aktif', $email));

        return $this->bearer($this->token[$email]);
    }

    // ------------------------------------------------------------ feeding: petugas

    public function test_feeding_mencatat_petugas_dari_akun_login_bukan_dari_input(): void
    {
        $k = $this->buatKucing();
        $budi = $this->makeUser('admin', 'aktif', 'budi@uji.test');
        $this->token['budi@uji.test'] = $this->tokenFor($budi);

        $res = $this->postJson('/api/admin/feeding', [
            'id_kucing' => $k->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Tuntas', 'id_user' => 99999,   // mencoba mengaku orang lain
        ], $this->admin('budi@uji.test'))->assertCreated()->assertJsonPath('data.dicatat_oleh.id_user', $budi->id_user)->assertJsonPath('data.dicatat_oleh.nama', 'Uji admin');

        $this->assertSame($budi->id_user, PemberianMakan::findOrFail($res->json('data.id_pemberian'))->id_user);
    }

    public function test_petugas_tidak_berganti_saat_dikirim_ulang_atau_diedit_orang_lain(): void
    {
        $k = $this->buatKucing();
        $uuid = (string) Str::uuid();
        $a = $this->makeUser('admin', 'aktif', 'a@uji.test');
        $this->token['a@uji.test'] = $this->tokenFor($a);
        $body = ['client_uuid' => $uuid, 'id_kucing' => $k->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Tuntas'];
        $id = $this->postJson('/api/admin/feeding', $body, $this->admin('a@uji.test'))->assertCreated()->json('data.id_pemberian');

        $this->postJson('/api/admin/feeding', $body, $this->admin('b@uji.test'))->assertOk()->assertJsonPath('data.dicatat_oleh.id_user', $a->id_user);   // replay oleh orang lain
        $this->putJson("/api/admin/feeding/{$id}", ['catatan' => 'Diedit'], $this->admin('b@uji.test'))->assertOk()->assertJsonPath('data.dicatat_oleh.id_user', $a->id_user);

        $this->assertSame($a->id_user, PemberianMakan::findOrFail($id)->id_user);
    }

    public function test_batch_feeding_mencatat_petugas_dan_daftar_dapat_difilter_per_petugas(): void
    {
        $k1 = $this->buatKucing();
        $k2 = $this->buatKucing();
        $a = $this->makeUser('admin', 'aktif', 'a@uji.test');
        $this->token['a@uji.test'] = $this->tokenFor($a);
        $b = $this->makeUser('admin', 'aktif', 'b@uji.test');
        $this->token['b@uji.test'] = $this->tokenFor($b);

        $this->postJson('/api/admin/feeding/batch', ['entries' => [['client_uuid' => (string) Str::uuid(), 'id_kucing' => $k1->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Tuntas']]], $this->admin('a@uji.test'))->assertOk();
        $this->postJson('/api/admin/feeding/batch', ['entries' => [['client_uuid' => (string) Str::uuid(), 'id_kucing' => $k2->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Belum']]], $this->admin('b@uji.test'))->assertOk();

        $this->getJson("/api/admin/feeding?id_user={$a->id_user}", $this->admin('a@uji.test'))->assertOk()->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.dicatat_oleh.id_user', $a->id_user);
        $this->getJson('/api/admin/feeding?id_user=99999', $this->admin('a@uji.test'))->assertStatus(422);
        $this->getJson('/api/admin/feeding?id_user=abc', $this->admin('a@uji.test'))->assertStatus(422);
    }

    public function test_rekap_memuat_kinerja_per_petugas_termasuk_data_lama_tanpa_pencatat(): void
    {
        $k = $this->buatKucing();
        $a = $this->makeUser('admin', 'aktif', 'a@uji.test');
        $this->token['a@uji.test'] = $this->tokenFor($a);
        foreach (['2026-11-24' => 'Tuntas', '2026-11-25' => 'Tuntas', '2026-11-26' => 'Belum'] as $tgl => $status) {
            PemberianMakan::create(['id_kucing' => $k->id_kucing, 'id_lokasi' => $k->id_lokasi, 'tanggal' => $tgl, 'status_pemberian' => $status, 'id_user' => $a->id_user]);
        }
        PemberianMakan::create(['id_kucing' => $k->id_kucing, 'id_lokasi' => $k->id_lokasi, 'tanggal' => '2026-11-23', 'status_pemberian' => 'Tuntas']);   // data lama

        $res = $this->getJson('/api/admin/feeding/rekap?periode=mingguan&tanggal=2026-11-26', $this->admin('a@uji.test'))->assertOk();
        $petugas = collect($res->json('data.per_petugas'));

        $this->assertSame(['id_user' => $a->id_user, 'nama' => 'Uji admin', 'tuntas' => 2, 'belum' => 1, 'terjadwal' => 0, 'total' => 3, 'persen_tuntas' => 66.7], $petugas->first());
        $lama = $petugas->firstWhere('id_user', null);
        $this->assertSame(['Tidak diketahui (data lama)', 1], [$lama['nama'], $lama['total']]);
    }

    // ------------------------------------------------------------ kesehatan: jatuh tempo

    private function catat(Kucing $k, array $o = [])
    {
        return $this->postJson("/api/admin/kucing/{$k->id_kucing}/kesehatan", $o + ['jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-11-01'], $this->admin());
    }

    public function test_tindakan_berulang_boleh_punya_jatuh_tempo_berikutnya(): void
    {
        $k = $this->buatKucing();

        $res = $this->catat($k, ['jatuh_tempo_berikutnya' => '2026-12-01', 'catatan' => 'Tricat dosis 1'])->assertCreated()->assertJsonPath('data.jatuh_tempo_berikutnya', '2026-12-01');
        $this->putJson("/api/admin/kesehatan/{$res->json('data.id_kesehatan')}", ['jatuh_tempo_berikutnya' => '2026-12-15'], $this->admin())->assertOk()->assertJsonPath('data.jatuh_tempo_berikutnya', '2026-12-15');
        $this->putJson("/api/admin/kesehatan/{$res->json('data.id_kesehatan')}", ['jatuh_tempo_berikutnya' => null], $this->admin())->assertOk()->assertJsonPath('data.jatuh_tempo_berikutnya', null);
    }

    public function test_validasi_jatuh_tempo_berikutnya(): void
    {
        $k = $this->buatKucing();

        $this->catat($k, ['jenis_tindakan' => 'Pemeriksaan', 'jatuh_tempo_berikutnya' => '2026-12-01'])->assertStatus(422)->assertJsonValidationErrors('jatuh_tempo_berikutnya');   // bukan tindakan berulang
        $this->catat($k, ['jenis_tindakan' => 'Sterilisasi', 'jatuh_tempo_berikutnya' => '2026-12-01'])->assertStatus(422);
        foreach (['2026-11-01', '2026-10-01', '2030-01-01', '01-12-2026', 'besok'] as $salah) {
            $this->catat($k, ['jatuh_tempo_berikutnya' => $salah])->assertStatus(422)->assertJsonValidationErrors('jatuh_tempo_berikutnya');   // harus setelah tanggal tindakan, tidak terlalu jauh, format valid
        }
        $id = $this->catat($k, ['jenis_tindakan' => 'Pemeriksaan'])->assertCreated()->json('data.id_kesehatan');
        $this->putJson("/api/admin/kesehatan/{$id}", ['jatuh_tempo_berikutnya' => '2026-12-01'], $this->admin())->assertStatus(422);   // jenis catatan ini bukan berulang
        $this->assertSame(1, RiwayatKesehatan::count());
    }

    public function test_batch_kesehatan_menerapkan_aturan_jatuh_tempo_yang_sama(): void
    {
        $k = $this->buatKucing();
        $e = fn (array $o) => $o + ['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Obat Cacing', 'tanggal' => '2026-11-10', 'client_uuid' => (string) Str::uuid()];

        $res = $this->postJson('/api/admin/kesehatan/batch', ['entries' => [
            $e(['jatuh_tempo_berikutnya' => '2026-12-10']),
            $e(['jatuh_tempo_berikutnya' => '2026-11-10']),
            $e(['jenis_tindakan' => 'Pemeriksaan', 'jatuh_tempo_berikutnya' => '2026-12-10']),
        ]], $this->admin())->assertOk()->assertJsonPath('data.ringkasan', ['dibuat' => 1, 'sudah_ada' => 0, 'ditolak' => 2]);

        $this->assertArrayHasKey('jatuh_tempo_berikutnya', $res->json('data.hasil.1.errors'));
        $this->assertArrayHasKey('jatuh_tempo_berikutnya', $res->json('data.hasil.2.errors'));
    }

    public function test_daftar_jatuh_tempo_hanya_tindakan_terbaru_kucing_di_kampus_diurutkan(): void
    {
        $terlambat = $this->buatKucing(['nama_kucing' => 'Terlambat']);
        $hariIni = $this->buatKucing(['nama_kucing' => 'HariIni']);
        $segera = $this->buatKucing(['nama_kucing' => 'Segera']);
        $jauh = $this->buatKucing(['nama_kucing' => 'Jauh']);
        $sudahDiulang = $this->buatKucing(['nama_kucing' => 'SudahDiulang']);
        $mati = $this->buatKucing(['nama_kucing' => 'Mati', 'status_kucing' => 'Almarhum']);
        $diadopsi = $this->buatKucing(['nama_kucing' => 'Diadopsi', 'status_kucing' => 'Diadopsi']);

        $this->catat($terlambat, ['jatuh_tempo_berikutnya' => '2026-11-20'])->assertCreated();
        $this->catat($hariIni, ['jatuh_tempo_berikutnya' => '2026-11-26'])->assertCreated();
        $this->catat($segera, ['jenis_tindakan' => 'Obat Kutu', 'jatuh_tempo_berikutnya' => '2026-12-01'])->assertCreated();
        $this->catat($jauh, ['jatuh_tempo_berikutnya' => '2027-01-15'])->assertCreated();
        $this->catat($sudahDiulang, ['tanggal' => '2026-09-01', 'jatuh_tempo_berikutnya' => '2026-10-01'])->assertCreated();       // jatuh tempo lama
        $this->catat($sudahDiulang, ['tanggal' => '2026-10-05'])->assertCreated();                                                    // sudah diulang, tanpa jadwal baru
        foreach ([$mati, $diadopsi] as $bukanDiKampus) {
            RiwayatKesehatan::create(['id_kucing' => $bukanDiKampus->id_kucing, 'jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-10-01', 'jatuh_tempo_berikutnya' => '2026-11-01']);
        }

        $res = $this->getJson('/api/admin/kesehatan/jatuh-tempo', $this->admin())->assertOk();

        $this->assertSame(['Terlambat', 'HariIni', 'Segera'], array_column(array_column($res->json('data'), 'kucing'), 'nama_kucing'));   // terlama dulu; yang jauh, sudah diulang, mati, diadopsi tidak ikut
        $this->assertSame(['terlambat', 'hari_ini', 'segera'], array_column($res->json('data'), 'status'));
        $this->assertSame([6, 0, 0], array_column($res->json('data'), 'terlambat_hari'));
        $this->assertSame([0, 0, 5], array_column($res->json('data'), 'sisa_hari'));
        $this->assertSame(['total' => 3, 'jumlah_terlambat' => 1, 'jumlah_segera' => 2], $res->json('meta'));
        $this->assertSame(['id_kesehatan', 'kucing', 'jenis_tindakan', 'tanggal_tindakan', 'jatuh_tempo', 'status', 'terlambat_hari', 'sisa_hari'], array_keys($res->json('data.0')));

        $this->getJson('/api/admin/kesehatan/jatuh-tempo?dalam_hari=0', $this->admin())->assertJsonPath('meta.total', 2);        // hanya yang sudah lewat/hari ini
        $this->getJson('/api/admin/kesehatan/jatuh-tempo?dalam_hari=60', $this->admin())->assertJsonPath('meta.total', 4);       // jendela lebih lebar memuat 'Jauh'
        foreach (['dalam_hari=-1', 'dalam_hari=366', 'dalam_hari=abc'] as $salah) {
            $this->getJson("/api/admin/kesehatan/jatuh-tempo?{$salah}", $this->admin())->assertStatus(422);
        }
    }

    public function test_dashboard_memperingatkan_tindakan_kesehatan_yang_lewat_jatuh_tempo(): void
    {
        $this->catat($this->buatKucing(), ['jatuh_tempo_berikutnya' => '2026-11-20'])->assertCreated();
        $this->catat($this->buatKucing(), ['jatuh_tempo_berikutnya' => '2026-12-20'])->assertCreated();

        $p = collect($this->getJson('/api/admin/dashboard/stats', $this->admin())->json('data.peringatan'))->keyBy('kode');

        $this->assertSame(1, $p['kesehatan_jatuh_tempo']['jumlah']);
        $this->assertSame('admin/kesehatan/jatuh-tempo?dalam_hari=0', $p['kesehatan_jatuh_tempo']['rujukan']);
    }

    // ------------------------------------------------------------ profil kucing

    public function test_profil_kucing_menyimpan_warna_dan_perkiraan_usia(): void
    {
        $lokasi = $this->danau->id_lokasi;
        $res = $this->postJson('/api/admin/kucing', [
            'id_lokasi' => $lokasi, 'nama_kucing' => 'Mochi', 'jenis_kelamin' => 'Jantan', 'warna_bulu' => '  Belang   tiga  ', 'perkiraan_tanggal_lahir' => '2026-05-26',
        ], $this->admin())->assertCreated()->assertJsonPath('data.warna_bulu', 'Belang tiga')->assertJsonPath('data.perkiraan_tanggal_lahir', '2026-05-26')->assertJsonPath('data.perkiraan_usia_bulan', 6);

        $id = $res->json('data.id_kucing');
        $this->putJson("/api/admin/kucing/{$id}", ['perkiraan_tanggal_lahir' => '2025-11-26'], $this->admin())->assertOk()->assertJsonPath('data.perkiraan_usia_bulan', 12);
        $this->putJson("/api/admin/kucing/{$id}", ['perkiraan_tanggal_lahir' => null, 'warna_bulu' => null], $this->admin())->assertOk()->assertJsonPath('data.perkiraan_usia_bulan', null)->assertJsonPath('data.warna_bulu', null);
    }

    public function test_usia_dan_warna_tampil_di_katalog_publik_dan_validasinya(): void
    {
        $k = $this->buatKucing(['status_kucing' => 'Tersedia', 'warna_bulu' => 'Oren', 'perkiraan_tanggal_lahir' => '2026-08-26']);

        $this->getJson("/api/kucing/{$k->id_kucing}")->assertOk()->assertJsonPath('data.warna_bulu', 'Oren')->assertJsonPath('data.perkiraan_usia_bulan', 3)
            ->assertJsonMissingPath('data.perkiraan_tanggal_lahir');                                     // tanggal tepatnya hanya untuk admin

        foreach (['2026-11-27', '2026-12-01', '1990-01-01', '26-05-2026', 'kemarin'] as $salah) {
            $this->putJson("/api/admin/kucing/{$k->id_kucing}", ['perkiraan_tanggal_lahir' => $salah], $this->admin())->assertStatus(422)->assertJsonValidationErrors('perkiraan_tanggal_lahir');
        }
        $this->putJson("/api/admin/kucing/{$k->id_kucing}", ['warna_bulu' => str_repeat('a', 61)], $this->admin())->assertStatus(422);
        $this->assertSame('2026-08-26', $k->refresh()->perkiraan_tanggal_lahir->format('Y-m-d'));
    }

    // ------------------------------------------------------------ penandaan status

    private function tandai(Kucing $k, array $o = [], ?array $h = null)
    {
        return $this->postJson("/api/admin/kucing/{$k->id_kucing}/tandai-status", $o + ['status' => 'Almarhum'], $h ?? $this->admin());
    }

    public function test_menandai_kucing_almarhum_tercatat_bertanggal_beralasan_dan_keluar_dari_katalog(): void
    {
        $k = $this->buatKucing(['status_kucing' => 'Terdata']);

        $this->tandai($k, ['tanggal' => '2026-10-15', 'alasan' => '  Ditabrak motor  '])->assertOk()->assertJsonPath('data.status_kucing', 'Almarhum');

        $r = RiwayatStatusKucing::firstOrFail();
        $this->assertSame(['Terdata', 'Almarhum', '2026-10-15', 'Ditabrak motor'], [$r->status_lama, $r->status_baru, $r->tanggal->format('Y-m-d'), $r->alasan]);
        $this->assertNotNull($r->id_user);
        $this->assertDatabaseHas('audit_log', ['aktivitas' => 'TANDAI_STATUS', 'nama_tabel' => 'kucing', 'id_data' => $k->id_kucing]);
        $this->getJson('/api/kucing')->assertOk()->assertJsonPath('meta.total', 0);                          // tidak tampil di katalog publik
        $this->postJson('/api/admin/feeding', ['id_kucing' => $k->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Tuntas'], $this->admin())->assertStatus(422);   // tidak lagi diberi makan
    }

    public function test_tanggal_hari_ini_menurut_wib_diterima_walau_di_utc_masih_kemarin(): void
    {
        // 27 Nov 2026 01.00 WIB = 26 Nov 18.00 UTC; zona aplikasi UTC tidak boleh menolak "hari ini" menurut WIB.
        Carbon::setTestNow(Carbon::create(2026, 11, 27, 1, 0, 0, 'Asia/Jakarta'));
        $k = $this->buatKucing(['status_kucing' => 'Terdata']);
        $h = $this->admin();

        $this->tandai($k, ['tanggal' => '2026-11-27'], $h)->assertOk();
        $this->tandai($k, ['status' => 'Terdata', 'tanggal' => '2026-11-27', 'alasan' => 'Koreksi'], $h)->assertOk();
        $this->putJson("/api/admin/kucing/{$k->id_kucing}", ['perkiraan_tanggal_lahir' => '2026-11-27'], $h)->assertOk();
        $this->tandai($k, ['tanggal' => '2026-11-28'], $h)->assertStatus(422)->assertJsonValidationErrors('tanggal');
    }

    public function test_tanggal_bawaan_hari_ini_dan_tidak_boleh_masa_depan(): void
    {
        $k = $this->buatKucing(['status_kucing' => 'Terdata']);
        $h = $this->admin();

        foreach (['2026-11-27', '2014-01-01', '15-10-2026', 'kemarin'] as $salah) {
            $this->tandai($k, ['tanggal' => $salah], $h)->assertStatus(422)->assertJsonValidationErrors('tanggal');
        }
        $this->tandai($k, [], $h)->assertOk();

        $this->assertSame('2026-11-26', RiwayatStatusKucing::firstOrFail()->tanggal->format('Y-m-d'));
    }

    public function test_transisi_status_yang_diizinkan_dan_ditolak(): void
    {
        $h = $this->admin();
        $hilang = $this->buatKucing(['status_kucing' => 'Terdata']);

        $this->tandai($hilang, ['status' => 'Hilang', 'alasan' => 'Tidak terlihat 3 minggu'], $h)->assertOk();
        $this->tandai($hilang, ['status' => 'Hilang'], $h)->assertStatus(422)->assertJsonValidationErrors('status');               // sudah berstatus itu
        $this->tandai($hilang, ['status' => 'Terdata', 'alasan' => 'Ditemukan di FIP'], $h)->assertOk()->assertJsonPath('data.status_kucing', 'Terdata');   // ditemukan kembali

        $this->tandai($hilang, ['status' => 'Almarhum'], $h)->assertOk();
        $this->tandai($hilang, ['status' => 'Terdata'], $h)->assertStatus(422)->assertJsonValidationErrors('alasan');                 // koreksi wajib beralasan
        $this->tandai($hilang, ['status' => 'Terdata', 'alasan' => 'Salah tandai, ternyata masih hidup'], $h)->assertOk();

        foreach (['Tersedia', 'Diadopsi', 'Proses Screening', 'Bebas'] as $bukanTarget) {
            $this->tandai($hilang, ['status' => $bukanTarget], $h)->assertStatus(422)->assertJsonValidationErrors('status');            // hanya Almarhum/Hilang/Terdata
        }
        $this->assertSame(['Hilang', 'Terdata', 'Almarhum', 'Terdata'], RiwayatStatusKucing::orderBy('id_riwayat_status')->pluck('status_baru')->all());   // hanya yang berhasil tercatat
    }

    public function test_kucing_dalam_alur_adopsi_tidak_bisa_ditandai(): void
    {
        $h = $this->admin();
        foreach (['Proses Screening', 'Diadopsi'] as $status) {
            $k = $this->buatKucing(['status_kucing' => $status]);
            $this->tandai($k, ['status' => 'Almarhum'], $h)->assertStatus(422)->assertJsonValidationErrors('status');
            $this->assertSame($status, $k->refresh()->status_kucing);
        }

        $tersedia = $this->buatKucing(['status_kucing' => 'Tersedia']);
        $this->buatPengajuan($tersedia, 'MENUNGGU');
        $this->tandai($tersedia, ['status' => 'Hilang'], $h)->assertStatus(422);                                                       // masih ada pengajuan berjalan
        $this->assertSame('Tersedia', $tersedia->refresh()->status_kucing);

        $kosong = $this->buatKucing(['status_kucing' => 'Tersedia']);
        $this->tandai($kosong, ['status' => 'Hilang'], $h)->assertOk();
        $this->assertSame(0, RiwayatStatusKucing::where('id_kucing', $tersedia->id_kucing)->count());
    }

    public function test_penandaan_massal_per_kucing_mandiri_dan_dicatat_sekali(): void
    {
        $h = $this->admin();
        $a = $this->buatKucing(['status_kucing' => 'Terdata']);
        $b = $this->buatKucing(['status_kucing' => 'Tersedia']);
        $sudah = $this->buatKucing(['status_kucing' => 'Almarhum']);
        $adopsi = $this->buatKucing(['status_kucing' => 'Diadopsi']);

        $res = $this->postJson('/api/admin/kucing/tandai-massal', ['ids' => [$a->id_kucing, $b->id_kucing, $sudah->id_kucing, $adopsi->id_kucing], 'status' => 'Almarhum', 'tanggal' => '2026-09-01', 'alasan' => 'Hasil pembersihan data presensi'], $h)
            ->assertOk()->assertJsonPath('data.ringkasan', ['diubah' => 2, 'dilewati' => 2]);

        $this->assertSame(['diubah', 'diubah', 'dilewati', 'dilewati'], array_column($res->json('data.hasil'), 'status'));
        $this->assertStringContainsString('sudah berstatus Almarhum', $res->json('data.hasil.2.alasan'));
        $this->assertSame(['Almarhum', 'Almarhum', 'Almarhum', 'Diadopsi'], [$a->refresh()->status_kucing, $b->refresh()->status_kucing, $sudah->refresh()->status_kucing, $adopsi->refresh()->status_kucing]);
        $this->assertSame(2, RiwayatStatusKucing::where('alasan', 'Hasil pembersihan data presensi')->count());
        $this->assertSame(1, AuditLog::where('aktivitas', 'TANDAI_MASSAL')->count());

        $this->postJson('/api/admin/kucing/tandai-massal', ['ids' => [$a->id_kucing], 'status' => 'Almarhum'], $h)->assertOk()->assertJsonPath('data.ringkasan.diubah', 0);   // tidak ada perubahan
        $this->assertSame(1, AuditLog::where('aktivitas', 'TANDAI_MASSAL')->count());
    }

    public function test_validasi_penandaan_massal(): void
    {
        $k = $this->buatKucing();
        $h = $this->admin();
        $uri = '/api/admin/kucing/tandai-massal';

        $this->postJson($uri, [], $h)->assertStatus(422)->assertJsonValidationErrors(['ids', 'status']);
        foreach ([
            ['ids' => [], 'status' => 'Almarhum'],
            ['ids' => [$k->id_kucing, $k->id_kucing], 'status' => 'Almarhum'],     // ganda
            ['ids' => [99999], 'status' => 'Almarhum'],                              // tidak ada
            ['ids' => ['a'], 'status' => 'Almarhum'],
            ['ids' => array_fill(0, 101, $k->id_kucing), 'status' => 'Almarhum'],
            ['ids' => [$k->id_kucing], 'status' => 'Terdata'],                       // massal hanya untuk Almarhum/Hilang
        ] as $salah) {
            $this->postJson($uri, $salah, $h)->assertStatus(422);
        }
        $this->postJson("/api/admin/kucing/{$k->id_kucing}/tandai-status", ['status' => 'Almarhum', 'ids' => [1]], $h)->assertStatus(422);   // ids hanya untuk massal
        $this->assertSame(0, RiwayatStatusKucing::count());
    }

    public function test_riwayat_status_mencakup_perubahan_dari_semua_jalur(): void
    {
        $k = $this->buatKucing(['status_kucing' => 'Tersedia']);
        $h = $this->admin();
        $p = $this->buatPengajuan($k, 'MENUNGGU');

        $this->putJson("/api/admin/adopsi/{$p->id_pengajuan}/status", ['status' => 'SCREENING'], $h)->assertOk();             // otomatis: Tersedia -> Proses Screening oleh admin
        $this->app['auth']->forgetGuards();                                                                                    // permintaan publik: di produksi tiap request berdiri sendiri
        $this->postJson("/api/adopsi/tracking/{$p->kode_tracking}/tarik", ['nomor_pengajuan' => $p->nomor_pengajuan])->assertOk();   // pelamar: kembali Tersedia (tanpa akun login)
        $this->putJson("/api/admin/kucing/{$k->id_kucing}", ['status_kucing' => 'Terdata'], $h)->assertOk();                  // edit biasa
        $this->tandai($k, ['status' => 'Hilang', 'alasan' => 'Hilang dari Danau', 'tanggal' => '2026-11-20'], $h)->assertOk();

        $res = $this->getJson("/api/admin/kucing/{$k->id_kucing}/riwayat-status", $h)->assertOk();
        $riwayat = $res->json('data');

        $this->assertCount(4, $riwayat);
        // Urut menurut tanggal kejadian (terbaru di atas), lalu urutan pencatatan: Hilang bertanggal 20 Nov jadi paling bawah.
        $this->assertSame(['Terdata', 'Tersedia', 'Proses Screening', 'Hilang'], array_column($riwayat, 'status_baru'));
        $hilang = collect($riwayat)->firstWhere('status_baru', 'Hilang');
        $this->assertSame(['Terdata', 'Hilang dari Danau', '2026-11-20'], [$hilang['status_lama'], $hilang['alasan'], $hilang['tanggal']]);
        $this->assertNotNull($hilang['oleh']['nama']);
        $dariPelamar = collect($riwayat)->firstWhere('status_baru', 'Tersedia');                                              // pengajuan ditarik pelamar (tanpa login)
        $this->assertNull($dariPelamar['oleh']);
        $this->assertSame('Proses Screening', collect($riwayat)->firstWhere('status_baru', 'Proses Screening')['status_baru']);
        $this->assertSame(['id_riwayat_status', 'status_lama', 'status_baru', 'tanggal', 'alasan', 'oleh'], array_keys($riwayat[0]));
        $this->getJson('/api/admin/kucing/99999/riwayat-status', $h)->assertNotFound();
    }

    public function test_endpoint_data_operasional_hanya_untuk_admin(): void
    {
        $k = $this->buatKucing();
        $rute = [
            ['getJson', '/api/admin/kesehatan/jatuh-tempo'],
            ['postJson', "/api/admin/kucing/{$k->id_kucing}/tandai-status"],
            ['postJson', '/api/admin/kucing/tandai-massal'],
            ['getJson', "/api/admin/kucing/{$k->id_kucing}/riwayat-status"],
        ];
        $panggil = fn (string $m, string $u, array $h = []) => $m === 'getJson' ? $this->getJson($u, $h) : $this->$m($u, [], $h);

        foreach ($rute as [$metode, $uri]) {
            $this->app['auth']->forgetGuards();
            $panggil($metode, $uri)->assertStatus(401);
            $panggil($metode, $uri, $this->asRole('superadmin'))->assertStatus(403);
            $panggil($metode, $uri, $this->asRole('adopter'))->assertStatus(403);
        }
        $this->assertSame(0, RiwayatStatusKucing::count());
    }

    public function test_data_baru_ikut_dalam_penarikan_sinkronisasi_offline(): void
    {
        $k = $this->buatKucing(['warna_bulu' => 'Hitam', 'perkiraan_tanggal_lahir' => '2026-05-26']);
        $this->postJson('/api/admin/feeding', ['id_kucing' => $k->id_kucing, 'tanggal' => '2026-11-26', 'status_pemberian' => 'Tuntas'], $this->admin())->assertCreated();

        $d = $this->getJson('/api/admin/sync/pull', $this->admin())->assertOk()->json('data');

        $this->assertSame(['Hitam', '2026-05-26', 6], [$d['kucing'][0]['warna_bulu'], $d['kucing'][0]['perkiraan_tanggal_lahir'], $d['kucing'][0]['perkiraan_usia_bulan']]);
        $this->assertSame('Uji admin', $d['feeding'][0]['dicatat_oleh']['nama']);
    }
}
