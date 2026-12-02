<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\CatatanPengajuan;
use App\Models\LampiranPengajuan;
use App\Models\Notifikasi;
use App\Models\PengajuanAdopsi;
use App\Models\ScreeningAdopsi;
use App\Models\SerahTerima;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\Concerns\MembuatDataKucing;
use Tests\Concerns\MembuatPengajuan;
use Tests\TestCase;

/**
 * dev-backend-20: data pribadi pelamar dihapus 14 hari setelah pengajuan ditolak/dibatalkan.
 * Waktu dibekukan 26 Nov 2026 10.00 WIB.
 */
class PrivasiRetensiApiTest extends TestCase
{
    use InteractsWithApiAuth, MembuatDataKucing, MembuatPengajuan, RefreshDatabase;

    private Carbon $awal;

    /** @var array<string, string> */
    private array $token = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->awal = Carbon::create(2026, 11, 26, 10, 0, 0, 'Asia/Jakarta')->utc();   // UTC seperti produksi: nilai tersimpan = waktu UTC
        Carbon::setTestNow($this->awal);
        $this->siapkanWilayah();
        Storage::fake('lampiran');
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function admin(string $email = 'admin-privasi@uji.test'): array
    {
        $this->token[$email] ??= $this->tokenFor($this->makeUser('admin', 'aktif', $email));

        return $this->bearer($this->token[$email]);
    }

    /** Pengajuan lengkap dengan data turunannya (lampiran + berkas, screening, catatan, notifikasi). */
    private function pengajuanLengkap(string $status = 'DITOLAK'): PengajuanAdopsi
    {
        $p = $this->buatPengajuan($this->buatKucing(['status_kucing' => 'Tersedia']), $status, ['tanggal_pengajuan' => '2026-11-20']);
        $path = $p->id_pengajuan.'/ktp-uji.jpg';
        Storage::disk('lampiran')->put($path, 'isi-ktp');
        LampiranPengajuan::create(['id_pengajuan' => $p->id_pengajuan, 'jenis_lampiran' => 'KTP', 'url_file' => $path]);
        $this->buatScreening($p);
        CatatanPengajuan::create(['id_pengajuan' => $p->id_pengajuan, 'id_user' => User::firstOrCreate(['email' => 'penulis@uji.test'], ['nama' => 'Penulis', 'password_hash' => 'Rahasia-123', 'role' => 'admin', 'status_akun' => 'aktif'])->id_user, 'jenis' => 'Catatan', 'isi' => 'Rumah dekat jalan raya.']);
        Notifikasi::create(['id_pengajuan' => $p->id_pengajuan, 'jenis_notifikasi' => 'Status Adopsi', 'kanal' => 'Email', 'isi_pesan' => 'Halo '.$p->nama_pemohon, 'status_pengiriman' => 'TERKIRIM']);

        return $p->refresh();
    }

    private function majuHari(float $hari): void
    {
        Carbon::setTestNow($this->awal->copy()->addHours((int) round($hari * 24)));
    }

    // ------------------------------------------------------------ pencatatan waktu keputusan

    public function test_semua_jalur_yang_mengakhiri_pengajuan_mencatat_waktu_keputusan(): void
    {
        // 1) admin menolak lewat API
        $a = $this->buatPengajuan($this->buatKucing(['status_kucing' => 'Tersedia']));
        $this->putJson("/api/admin/adopsi/{$a->id_pengajuan}/status", ['status' => 'DITOLAK'], $this->admin())->assertOk();
        // 2) pelamar menarik sendiri
        $b = $this->buatPengajuan($this->buatKucing(['status_kucing' => 'Tersedia']));
        $this->postJson("/api/adopsi/tracking/{$b->kode_tracking}/tarik", ['nomor_pengajuan' => $b->nomor_pengajuan])->assertOk();
        // 3) pengajuan antrean ditutup otomatis saat kucing diadopsi orang lain (lewat model, jalur yang sama dengan SerahTerimaService)
        $c = $this->buatPengajuan($this->buatKucing());
        $c->update(['status_pengajuan' => 'DITOLAK']);
        // status lain tidak mendapat waktu keputusan
        $d = $this->buatPengajuan($this->buatKucing(), 'SCREENING');

        foreach ([$a, $b, $c] as $p) {
            $this->assertTrue($p->refresh()->diputuskan_pada->equalTo($this->awal), "pengajuan {$p->id_pengajuan}");
        }
        $this->assertNull($d->refresh()->diputuskan_pada);
    }

    public function test_waktu_keputusan_tidak_bergeser_saat_disimpan_ulang(): void
    {
        $p = $this->pengajuanLengkap();
        $this->majuHari(5);

        $p->update(['nama_pemohon' => 'Nama Lain']);

        $this->assertTrue($p->refresh()->diputuskan_pada->equalTo($this->awal));
    }

    // ------------------------------------------------------------ pelacakan publik

    public function test_pelacakan_memberi_tahu_kapan_data_akan_dihapus(): void
    {
        $p = $this->pengajuanLengkap();

        $res = $this->getJson("/api/adopsi/tracking/{$p->kode_tracking}?nomor_pengajuan={$p->nomor_pengajuan}")->assertOk()
            ->assertJsonPath('data.akan_dihapus_pada', '2026-12-10')->assertJsonPath('data.data_dihapus', false)->assertJsonPath('data.nama_depan', 'Pemohon');

        $this->assertStringContainsString('2026-12-10', $res->json('data.keterangan'));
    }

    public function test_pengajuan_yang_masih_berjalan_tidak_punya_jadwal_penghapusan(): void
    {
        $p = $this->buatPengajuan($this->buatKucing(), 'SCREENING');

        $this->getJson("/api/adopsi/tracking/{$p->kode_tracking}")->assertOk()->assertJsonPath('data.akan_dihapus_pada', null)->assertJsonPath('data.data_dihapus', false);
    }

    // ------------------------------------------------------------ pembersihan

    public function test_belum_dibersihkan_sebelum_14_hari_dan_dibersihkan_tepat_pada_hari_ke_14(): void
    {
        $p = $this->pengajuanLengkap();

        $this->majuHari(13.9);
        Artisan::call('privasi:bersihkan');
        $this->assertNull($p->refresh()->dianonimkan_pada);
        $this->assertSame('Pemohon', explode(' ', $p->nama_pemohon)[0]);

        $this->majuHari(14);
        Artisan::call('privasi:bersihkan');
        $this->assertNotNull($p->refresh()->dianonimkan_pada);
    }

    public function test_pembersihan_menghapus_data_pribadi_berkas_dan_turunannya_tetapi_menyisakan_kerangka(): void
    {
        $p = $this->pengajuanLengkap();
        $kode = $p->kode_tracking;
        $nomor = $p->nomor_pengajuan;
        $idKucing = $p->id_kucing;
        $this->assertTrue(Storage::disk('lampiran')->exists($p->id_pengajuan.'/ktp-uji.jpg'));

        $this->majuHari(14);
        Artisan::call('privasi:bersihkan');
        $p->refresh();

        // data pribadi hilang
        $this->assertSame(['Data dihapus', '-', '-', '-'], [$p->nama_pemohon, $p->nomor_whatsapp, $p->email, $p->alamat]);
        $this->assertFalse(Storage::disk('lampiran')->exists($p->id_pengajuan.'/ktp-uji.jpg'));
        $this->assertSame(0, LampiranPengajuan::where('id_pengajuan', $p->id_pengajuan)->count());
        $this->assertSame(0, ScreeningAdopsi::where('id_pengajuan', $p->id_pengajuan)->count());
        $this->assertSame(0, CatatanPengajuan::where('id_pengajuan', $p->id_pengajuan)->count());
        $this->assertSame(0, Notifikasi::where('id_pengajuan', $p->id_pengajuan)->count());
        // kerangka tetap
        $this->assertSame([$nomor, $kode, $idKucing, 'DITOLAK'], [$p->nomor_pengajuan, $p->kode_tracking, $p->id_kucing, $p->status_pengajuan]);
        $this->assertSame(1, AuditLog::where('aktivitas', 'ANONIMISASI_PENGAJUAN')->where('id_data', $p->id_pengajuan)->count());
    }

    public function test_pelacakan_setelah_dibersihkan_menyatakan_data_sudah_dihapus(): void
    {
        $p = $this->pengajuanLengkap();
        $this->majuHari(14);
        Artisan::call('privasi:bersihkan');

        $res = $this->getJson("/api/adopsi/tracking/{$p->kode_tracking}?nomor_pengajuan={$p->nomor_pengajuan}")->assertOk()
            ->assertJsonPath('data.data_dihapus', true)->assertJsonPath('data.nama_depan', null)->assertJsonPath('data.akan_dihapus_pada', null)->assertJsonPath('data.status', 'DITOLAK');

        $this->assertStringContainsString('sudah dihapus', $res->json('data.keterangan'));
        $this->assertSame([], $res->json('data.lampiran'));
        $this->assertStringNotContainsString('Pemohon', $res->getContent());
    }

    public function test_admin_melihat_pengajuan_terhapus_dan_tidak_bisa_menambah_catatan(): void
    {
        $p = $this->pengajuanLengkap();
        $this->majuHari(14);
        Artisan::call('privasi:bersihkan');
        $h = $this->admin();

        $this->getJson("/api/admin/adopsi/{$p->id_pengajuan}", $h)->assertOk()->assertJsonPath('data.data_dihapus', true)->assertJsonPath('data.nama_pemohon', 'Data dihapus');
        $this->postJson("/api/admin/adopsi/{$p->id_pengajuan}/catatan", ['isi' => 'Catatan baru yang tidak boleh masuk.'], $h)->assertStatus(422)->assertJsonValidationErrors('pengajuan');
        $this->assertSame(0, CatatanPengajuan::count());
    }

    public function test_dibatalkan_pelamar_ikut_dibersihkan_tetapi_status_lain_tidak(): void
    {
        $batal = $this->pengajuanLengkap('DIBATALKAN');
        $menunggu = $this->buatPengajuan($this->buatKucing(), 'MENUNGGU', ['tanggal_pengajuan' => '2026-01-01']);
        $screening = $this->buatPengajuan($this->buatKucing(), 'SCREENING', ['tanggal_pengajuan' => '2026-01-01']);
        $setuju = $this->buatPengajuan($this->buatKucing(), 'DISETUJUI', ['tanggal_pengajuan' => '2026-01-01']);
        $selesai = $this->buatPengajuan($this->buatKucing(), 'SELESAI', ['tanggal_pengajuan' => '2026-01-01']);
        SerahTerima::create(['id_pengajuan' => $selesai->id_pengajuan, 'tanggal_serah_terima' => '2026-02-01']);

        $this->majuHari(400);
        Artisan::call('privasi:bersihkan');

        $this->assertNotNull($batal->refresh()->dianonimkan_pada);
        foreach ([$menunggu, $screening, $setuju, $selesai] as $p) {
            $this->assertNull($p->refresh()->dianonimkan_pada, $p->status_pengajuan);
            $this->assertStringStartsWith('Pemohon', $p->nama_pemohon);
        }
    }

    public function test_pengajuan_dengan_serah_terima_tidak_pernah_dibersihkan_walau_berstatus_akhir(): void
    {
        $p = $this->pengajuanLengkap();
        SerahTerima::create(['id_pengajuan' => $p->id_pengajuan, 'tanggal_serah_terima' => '2026-11-25']);

        $this->majuHari(100);
        Artisan::call('privasi:bersihkan');

        $this->assertNull($p->refresh()->dianonimkan_pada);
    }

    public function test_pengajuan_lama_tanpa_waktu_keputusan_tidak_dihapus_sembarangan(): void
    {
        $p = $this->pengajuanLengkap();
        PengajuanAdopsi::whereKey($p->id_pengajuan)->update(['diputuskan_pada' => null]);

        $this->majuHari(400);
        Artisan::call('privasi:bersihkan');

        $this->assertNull($p->refresh()->dianonimkan_pada);
    }

    public function test_pembersihan_aman_diulang_dan_tidak_menggandakan_audit(): void
    {
        $p = $this->pengajuanLengkap();
        $this->majuHari(14);

        Artisan::call('privasi:bersihkan');
        $pertama = $p->refresh()->dianonimkan_pada;
        $this->majuHari(30);
        Artisan::call('privasi:bersihkan');

        $this->assertTrue($p->refresh()->dianonimkan_pada->equalTo($pertama));
        $this->assertSame(1, AuditLog::where('aktivitas', 'ANONIMISASI_PENGAJUAN')->count());
        $this->assertStringContainsString('Pengajuan dibersihkan: 0', (function () { Artisan::call('privasi:bersihkan'); return Artisan::output(); })());
    }

    public function test_simulasi_hanya_menghitung_tanpa_menghapus(): void
    {
        $p = $this->pengajuanLengkap();
        $this->pengajuanLengkap();
        $this->majuHari(20);

        Artisan::call('privasi:bersihkan', ['--simulasi' => true]);

        $this->assertStringContainsString('Akan dibersihkan: 2', Artisan::output());
        $this->assertNull($p->refresh()->dianonimkan_pada);
        $this->assertSame(0, AuditLog::where('aktivitas', 'ANONIMISASI_PENGAJUAN')->count());
    }

    public function test_masa_retensi_dapat_diatur_lewat_konfigurasi(): void
    {
        config(['privasi.retensi_hari' => 30]);
        $p = $this->pengajuanLengkap();

        $this->getJson("/api/adopsi/tracking/{$p->kode_tracking}")->assertJsonPath('data.akan_dihapus_pada', '2026-12-26');

        $this->majuHari(20);
        Artisan::call('privasi:bersihkan');
        $this->assertNull($p->refresh()->dianonimkan_pada);

        $this->majuHari(30);
        Artisan::call('privasi:bersihkan');
        $this->assertNotNull($p->refresh()->dianonimkan_pada);
    }

    public function test_laporan_tetap_menghitung_pengajuan_yang_datanya_sudah_dihapus(): void
    {
        $this->pengajuanLengkap();
        $this->majuHari(14);
        Artisan::call('privasi:bersihkan');

        $this->getJson('/api/admin/laporan/bulanan?bulan=2026-11', $this->admin())->assertOk()
            ->assertJsonPath('data.adopsi.pengajuan_masuk', 1)->assertJsonPath('data.adopsi.pengajuan_per_status.DITOLAK', 1);
    }

    public function test_pembersihan_terjadwal_harian(): void
    {
        Artisan::call('schedule:list');

        $this->assertStringContainsString('privasi:bersihkan', Artisan::output());
    }
}
