<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Kucing;
use App\Models\PemberianMakan;
use App\Models\RiwayatKesehatan;
use App\Models\SerahTerima;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\Concerns\MembuatDataKucing;
use Tests\Concerns\MembuatPengajuan;
use Tests\TestCase;

/**
 * dev-backend-19: laporan bulanan + tren, ekspor CSV, dan impor feeding dari CSV.
 * Waktu dibekukan 26 Nov 2026 10.00 WIB.
 */
class LaporanEksporImporApiTest extends TestCase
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

    private function feeding(Kucing $k, string $tanggal, string $status): PemberianMakan
    {
        return PemberianMakan::create(['id_kucing' => $k->id_kucing, 'id_lokasi' => $k->id_lokasi, 'tanggal' => $tanggal, 'status_pemberian' => $status]);
    }

    // ------------------------------------------------------------ laporan bulanan

    public function test_laporan_bulanan_menghitung_batas_bulan_dengan_benar_termasuk_hari_pertama_dan_terakhir(): void
    {
        $k = $this->buatKucing();
        // Oktober: hari pertama dan terakhir ikut; 30 Sep dan 1 Nov tidak.
        $this->feeding($k, '2026-10-01', 'Tuntas');
        $this->feeding($k, '2026-10-31', 'Tuntas');
        $this->feeding($k, '2026-10-15', 'Belum');
        $this->feeding($k, '2026-09-30', 'Tuntas');
        $this->feeding($k, '2026-11-01', 'Tuntas');

        $res = $this->getJson('/api/admin/laporan/bulanan?bulan=2026-10', $this->admin())->assertOk()
            ->assertJsonPath('data.bulan', '2026-10')->assertJsonPath('data.dari', '2026-10-01')->assertJsonPath('data.sampai', '2026-10-31');

        $f = $res->json('data.feeding');
        $this->assertSame([2, 1, 66.7, 3], [$f['tuntas'], $f['belum'], $f['persen_tuntas'], $f['hari_tercatat']]);
        $this->assertCount(1, $f['per_lokasi']);
        $this->assertSame(['Danau', 'Kampus Ketintang', 2, 1], [$f['per_lokasi'][0]['nama_lokasi'], $f['per_lokasi'][0]['nama_kampus'], $f['per_lokasi'][0]['tuntas'], $f['per_lokasi'][0]['belum']]);
    }

    public function test_laporan_bulanan_tanpa_parameter_memakai_bulan_berjalan_wib(): void
    {
        $this->getJson('/api/admin/laporan/bulanan', $this->admin())->assertOk()->assertJsonPath('data.bulan', '2026-11')->assertJsonPath('data.sampai', '2026-11-30');
    }

    public function test_laporan_bulan_kosong_bernilai_nol_dan_persen_null_bukan_error(): void
    {
        $res = $this->getJson('/api/admin/laporan/bulanan?bulan=2025-03', $this->admin())->assertOk();

        $this->assertSame(0, $res->json('data.feeding.tuntas'));
        $this->assertNull($res->json('data.feeding.persen_tuntas'));
        $this->assertNull($res->json('data.adopsi.rata_rata_hari_proses'));
        $this->assertSame(0, $res->json('data.adopsi.pengajuan_masuk'));
        $this->assertSame(0, $res->json('data.kucing.baru_terdata'));
        $this->assertSame(0, $res->json('data.kesehatan.Vaksinasi'));
    }

    public function test_laporan_adopsi_kesehatan_dan_status_kucing(): void
    {
        $k = $this->buatKucing();
        $lain = $this->buatKucing(['status_steril' => 'Belum']);

        // Pengajuan: 31 Okt (batas bulan) dan satu di November.
        $this->buatPengajuan($k, 'SELESAI', ['tanggal_pengajuan' => '2026-10-10']);
        $this->buatPengajuan($k, 'DITOLAK', ['tanggal_pengajuan' => '2026-10-31']);
        $this->buatPengajuan($k, 'MENUNGGU', ['tanggal_pengajuan' => '2026-11-02']);
        $p = $this->buatPengajuan($k, 'SELESAI', ['tanggal_pengajuan' => '2026-09-20']);
        SerahTerima::create(['id_pengajuan' => $p->id_pengajuan, 'tanggal_serah_terima' => '2026-10-20']);   // 30 hari
        $p2 = $this->buatPengajuan($k, 'SELESAI', ['tanggal_pengajuan' => '2026-10-10']);
        SerahTerima::create(['id_pengajuan' => $p2->id_pengajuan, 'tanggal_serah_terima' => '2026-10-20']);   // 10 hari

        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Sterilisasi', 'tanggal' => '2026-10-31']);
        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-10-15']);
        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-11-01']);   // bulan lain

        $res = $this->getJson('/api/admin/laporan/bulanan?bulan=2026-10', $this->admin())->assertOk();

        $this->assertSame(3, $res->json('data.adopsi.pengajuan_masuk'));   // 10 Okt x2 dan 31 Okt (20 Sep dan 2 Nov tidak)
        $this->assertEquals(['MENUNGGU' => 0, 'DITOLAK' => 1, 'SELESAI' => 2], array_intersect_key($res->json('data.adopsi.pengajuan_per_status'), ['SELESAI' => 1, 'DITOLAK' => 1, 'MENUNGGU' => 1]));
        $this->assertSame(2, $res->json('data.adopsi.adopsi_selesai'));
        $this->assertEquals(20.0, $res->json('data.adopsi.rata_rata_hari_proses'));   // (30 + 10) / 2
        $this->assertSame(1, $res->json('data.sterilisasi.tindakan_bulan_ini'));
        $this->assertSame(1, $res->json('data.kesehatan.Vaksinasi'));
        $this->assertEquals(50.0, $res->json('data.sterilisasi.persentase_saat_ini'));   // 1 dari 2 kucing di kampus sudah steril
        $this->assertSame(2, $res->json('data.kucing.di_kampus_saat_ini'));

        // Penandaan status di November tercermin di laporan November, bukan Oktober.
        $lain->update(['status_kucing' => 'Almarhum']);
        $this->assertSame(1, $this->getJson('/api/admin/laporan/bulanan?bulan=2026-11', $this->admin())->json('data.kucing.ditandai_almarhum'));
        $this->assertSame(0, $this->getJson('/api/admin/laporan/bulanan?bulan=2026-10', $this->admin())->json('data.kucing.ditandai_almarhum'));
    }

    public function test_kucing_baru_dikelompokkan_menurut_wib_bukan_utc(): void
    {
        $k = $this->buatKucing();
        // 31 Okt 18.00 UTC = 1 Nov 01.00 WIB -> masuk November.
        $k->forceFill(['created_at' => '2026-10-31 18:00:00'])->saveQuietly();
        $k2 = $this->buatKucing();
        $k2->forceFill(['created_at' => '2026-10-31 16:59:00'])->saveQuietly();   // 31 Okt 23.59 WIB -> Oktober

        $this->assertSame(1, $this->getJson('/api/admin/laporan/bulanan?bulan=2026-11', $this->admin())->json('data.kucing.baru_terdata'));
        $this->assertSame(1, $this->getJson('/api/admin/laporan/bulanan?bulan=2026-10', $this->admin())->json('data.kucing.baru_terdata'));
    }

    public function test_validasi_bulan_laporan(): void
    {
        foreach (['2026-12', '2019-12', 'abc', '2026-13', '2026-1'] as $bulan) {
            $this->getJson("/api/admin/laporan/bulanan?bulan={$bulan}", $this->admin())->assertStatus(422);
        }
    }

    // ------------------------------------------------------------ tren

    public function test_tren_menghasilkan_deret_bulanan_lengkap_terlama_dulu(): void
    {
        $k = $this->buatKucing();
        $this->feeding($k, '2026-09-30', 'Tuntas');
        $this->feeding($k, '2026-10-05', 'Tuntas');
        $this->feeding($k, '2026-10-06', 'Belum');
        $this->feeding($k, '2026-08-31', 'Tuntas');   // di luar rentang 3 bulan
        $this->buatPengajuan($k, 'MENUNGGU', ['tanggal_pengajuan' => '2026-11-02']);
        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Sterilisasi', 'tanggal' => '2026-11-26']);

        $res = $this->getJson('/api/admin/laporan/tren?jumlah_bulan=3', $this->admin())->assertOk();
        $deret = collect($res->json('data'));

        $this->assertSame(['2026-09', '2026-10', '2026-11'], $deret->pluck('bulan')->all());
        $this->assertSame([1, 1, 0], $deret->pluck('feeding_tuntas')->all());
        $this->assertSame([0, 1, 0], $deret->pluck('feeding_belum')->all());
        $this->assertEquals([100.0, 50.0, null], $deret->pluck('persen_tuntas')->all());
        $this->assertSame([0, 0, 1], $deret->pluck('pengajuan_masuk')->all());
        $this->assertSame([0, 0, 1], $deret->pluck('tindakan_sterilisasi')->all());
        $this->assertSame([0, 0, 1], $deret->pluck('kucing_baru')->all());
    }

    public function test_tren_bawaan_dua_belas_bulan_dan_batas_parameter(): void
    {
        $this->assertCount(12, $this->getJson('/api/admin/laporan/tren', $this->admin())->assertOk()->json('data'));
        $this->assertSame('2025-12', $this->getJson('/api/admin/laporan/tren', $this->admin())->json('data.0.bulan'));
        $this->assertCount(24, $this->getJson('/api/admin/laporan/tren?jumlah_bulan=24', $this->admin())->assertOk()->json('data'));

        foreach (['1', '25', '0', 'abc', '-3'] as $n) {
            $this->getJson("/api/admin/laporan/tren?jumlah_bulan={$n}", $this->admin())->assertStatus(422);
        }
    }

    public function test_laporan_hanya_untuk_admin(): void
    {
        foreach (['/api/admin/laporan/bulanan', '/api/admin/laporan/tren', '/api/admin/ekspor/kucing'] as $uri) {
            $this->app['auth']->forgetGuards();   // guard menyimpan user dari request sebelumnya dalam satu tes
            $this->getJson($uri)->assertUnauthorized();
            $this->getJson($uri, $this->asRole('superadmin'))->assertForbidden();
            $this->getJson($uri, $this->asRole('adopter'))->assertForbidden();
        }
        $this->postJson('/api/admin/impor/feeding', [], $this->asRole('superadmin'))->assertForbidden();
    }

    // ------------------------------------------------------------ ekspor

    /** @return array<int, array<int, string|null>> */
    private function baris(string $isi, string $pemisah = ';'): array
    {
        $isi = ltrim($isi, "\xEF\xBB\xBF");

        return array_map(fn ($b) => str_getcsv($b, $pemisah, '"', ''), array_values(array_filter(preg_split('/\r\n|\n/', $isi))));
    }

    public function test_ekspor_kucing_berupa_csv_utf8_dengan_bom_dan_tercatat_di_audit_log(): void
    {
        $this->buatKucing(['nama_kucing' => 'Si Belang, Manis']);

        $res = $this->get('/api/admin/ekspor/kucing', $this->admin() + ['Accept' => 'text/csv'])->assertOk();
        $isi = $res->streamedContent();

        $this->assertStringStartsWith("\xEF\xBB\xBF", $isi);
        $this->assertStringContainsString('text/csv', $res->headers->get('Content-Type'));
        $this->assertStringContainsString('meownesa-kucing-20261126.csv', $res->headers->get('Content-Disposition'));
        $this->assertStringContainsString('no-store', $res->headers->get('Cache-Control'));

        $b = $this->baris($isi);
        $this->assertSame('kode_kucing', $b[0][0]);
        $this->assertSame(['TST-', 'Si Belang, Manis', 'Danau', 'Kampus Ketintang'], [substr($b[1][0], 0, 4), $b[1][1], $b[1][8], $b[1][9]]);

        $this->assertSame(1, AuditLog::where('aktivitas', 'EKSPOR')->where('nama_tabel', 'kucing')->count());
    }

    public function test_ekspor_menetralkan_csv_injection(): void
    {
        $this->buatKucing(['nama_kucing' => '=HYPERLINK("http://jahat.test","klik")', 'deskripsi' => '+cmd|calc']);

        $b = $this->baris($this->get('/api/admin/ekspor/kucing', $this->admin())->streamedContent());

        $this->assertSame('\'=HYPERLINK("http://jahat.test","klik")', $b[1][1]);
        $this->assertSame("'+cmd|calc", $b[1][10]);
    }

    public function test_ekspor_feeding_menghormati_rentang_tanggal_dan_pemisah_koma(): void
    {
        $k = $this->buatKucing();
        $this->feeding($k, '2026-10-01', 'Tuntas');
        $this->feeding($k, '2026-10-31', 'Belum');
        $this->feeding($k, '2026-11-01', 'Tuntas');
        $this->feeding($k, '2026-09-30', 'Tuntas');

        $b = $this->baris($this->get('/api/admin/ekspor/feeding?dari=2026-10-01&sampai=2026-10-31&pemisah=koma', $this->admin())->streamedContent(), ',');

        $this->assertCount(3, $b);   // judul + 2 baris
        $this->assertSame(['tanggal', 'lokasi', 'kampus', 'kode_kucing', 'nama_kucing', 'status_pemberian', 'petugas', 'catatan'], $b[0]);
        $this->assertSame(['2026-10-01', '2026-10-31'], [$b[1][0], $b[2][0]]);
    }

    public function test_ekspor_kesehatan_dan_adopsi_rentang_inklusif_dan_tanpa_alamat(): void
    {
        $k = $this->buatKucing();
        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-10-31']);
        RiwayatKesehatan::create(['id_kucing' => $k->id_kucing, 'jenis_tindakan' => 'Vaksinasi', 'tanggal' => '2026-11-01']);
        $this->buatPengajuan($k, 'MENUNGGU', ['tanggal_pengajuan' => '2026-10-31']);
        $this->buatPengajuan($k, 'MENUNGGU', ['tanggal_pengajuan' => '2026-11-01']);

        $kes = $this->baris($this->get('/api/admin/ekspor/kesehatan?sampai=2026-10-31', $this->admin())->streamedContent());
        $this->assertCount(2, $kes);

        $adopsi = $this->baris($this->get('/api/admin/ekspor/adopsi?sampai=2026-10-31', $this->admin())->streamedContent());
        $this->assertCount(2, $adopsi);
        $this->assertNotContains('alamat', $adopsi[0]);
        $this->assertStringNotContainsString('Jl. Contoh', implode(';', $adopsi[1]));
        $this->assertContains('nomor_whatsapp', $adopsi[0]);
        $this->assertSame(1, AuditLog::where('aktivitas', 'EKSPOR')->where('nama_tabel', 'pengajuan_adopsi')->count());
    }

    public function test_ekspor_menolak_jenis_tak_dikenal_dan_rentang_terbalik(): void
    {
        $this->get('/api/admin/ekspor/password', $this->admin() + ['Accept' => 'application/json'])->assertNotFound();
        $this->getJson('/api/admin/ekspor/feeding?dari=2026-11-10&sampai=2026-11-01', $this->admin())->assertStatus(422);
        $this->getJson('/api/admin/ekspor/feeding?dari=10-11-2026', $this->admin())->assertStatus(422);
        $this->getJson('/api/admin/ekspor/feeding?pemisah=pipa', $this->admin())->assertStatus(422);
        $this->assertSame(0, AuditLog::where('aktivitas', 'EKSPOR')->count());
    }

    // ------------------------------------------------------------ impor

    private function impor(string $csv, bool $simulasi = false, string $nama = 'feeding.csv', ?string $email = null)
    {
        $berkas = UploadedFile::fake()->createWithContent($nama, $csv);
        $body = ['berkas' => $berkas] + ($simulasi ? ['simulasi' => '1'] : []);

        return $this->post('/api/admin/impor/feeding', $body, $this->admin($email ?? 'petugas@uji.test') + ['Accept' => 'application/json']);
    }

    public function test_impor_menyimpan_catatan_lama_dengan_petugas_pengimpor(): void
    {
        $csv = "tanggal;lokasi;status;catatan\n2026-10-01;Danau;Tuntas;Pagi\n2026-10-02;Danau;Belum;\n";

        $res = $this->impor($csv)->assertOk()->assertJsonPath('data.ringkasan.dibuat', 2)->assertJsonPath('data.ringkasan.ditolak', 0)->assertJsonPath('data.simulasi', false);

        $this->assertSame([2, 3], collect($res->json('data.hasil'))->pluck('baris')->all());
        $a = PemberianMakan::where('tanggal', '2026-10-01')->firstOrFail();
        $this->assertSame([$this->danau->id_lokasi, 'Tuntas', 'Pagi', null], [$a->id_lokasi, $a->status_pemberian, $a->catatan, $a->id_kucing]);
        $this->assertSame('petugas@uji.test', $a->pencatat->email);
        $this->assertSame(1, AuditLog::where('aktivitas', 'IMPOR_FEEDING')->count());
    }

    public function test_simulasi_tidak_menyimpan_apa_pun_dan_tidak_masuk_audit(): void
    {
        $csv = "tanggal;lokasi;status\n2026-10-01;Danau;Tuntas\n2026-10-02;Tidak Ada;Tuntas\n";

        $this->impor($csv, true)->assertOk()->assertJsonPath('data.simulasi', true)->assertJsonPath('data.ringkasan.valid', 1)->assertJsonPath('data.ringkasan.ditolak', 1)
            ->assertJsonPath('data.hasil.0.status', 'valid');

        $this->assertSame(0, PemberianMakan::count());
        $this->assertSame(0, AuditLog::where('aktivitas', 'IMPOR_FEEDING')->count());
    }

    public function test_simulasi_setelah_impor_melaporkan_baris_yang_sudah_ada(): void
    {
        $csv = "tanggal;lokasi;status\n2026-10-01;Danau;Tuntas\n2026-10-02;Danau;Belum\n";
        $this->impor("tanggal;lokasi;status\n2026-10-01;Danau;Tuntas\n")->assertOk()->assertJsonPath('data.ringkasan.dibuat', 1);

        $this->impor($csv, true)->assertOk()
            ->assertJsonPath('data.ringkasan.sudah_ada', 1)->assertJsonPath('data.ringkasan.valid', 1)->assertJsonPath('data.ringkasan.ditolak', 0)
            ->assertJsonPath('data.hasil.0.status', 'sudah_ada')->assertJsonPath('data.hasil.1.status', 'valid');

        $this->assertSame(1, PemberianMakan::count());
    }

    public function test_impor_ulang_berkas_yang_sama_tidak_menggandakan_data(): void
    {
        $csv = "tanggal,lokasi,status\n2026-10-01,Danau,Tuntas\n2026-10-02,Danau,Belum\n";

        $this->impor($csv)->assertOk()->assertJsonPath('data.ringkasan.dibuat', 2);
        $ulang = $this->impor($csv)->assertOk();

        $ulang->assertJsonPath('data.ringkasan.dibuat', 0)->assertJsonPath('data.ringkasan.sudah_ada', 2)->assertJsonPath('data.ringkasan.ditolak', 0);
        $this->assertSame(2, PemberianMakan::count());
        $this->assertSame(1, AuditLog::where('aktivitas', 'IMPOR_FEEDING')->count());   // impor kedua tidak mengubah apa pun
    }

    public function test_baris_bermasalah_ditolak_per_baris_dengan_nomor_asli_tanpa_menggagalkan_lainnya(): void
    {
        $k = $this->buatKucing(['status_kucing' => 'Almarhum']);   // data historis kucing yang sudah tiada tetap boleh diimpor
        $csv = implode("\n", [
            'tanggal;kode_kucing;lokasi;status;kampus',
            '2026-10-01;'.$k->kode_kucing.';;Done;',                  // baris 2: ok (alias Done, kucing dari kode)
            '31/10/2026;;Danau;Not yet;Ketintang',                     // baris 3: ok (format DD/MM/YYYY, alias, filter kampus)
            '2026-13-45;;Danau;Tuntas;',                               // baris 4: tanggal tidak valid
            '2026-10-03;;Danau;Mungkin;',                              // baris 5: status tidak dikenal
            '2026-10-04;;Atlantis;Tuntas;',                            // baris 6: lokasi tidak ada
            '2026-10-05;ZZZ-999;;Tuntas;',                             // baris 7: kode kucing tidak ada
            '2026-10-06;'.$k->kode_kucing.';FIP;Tuntas;',              // baris 8: lokasi bukan lokasi tetap kucing
            '2099-01-01;;Danau;Tuntas;',                               // baris 9: masa depan
            '2026-10-07;;;Tuntas;',                                    // baris 10: tanpa lokasi/kucing
        ])."\n";

        $res = $this->impor($csv)->assertOk()->assertJsonPath('data.ringkasan.dibuat', 2)->assertJsonPath('data.ringkasan.ditolak', 7);
        $hasil = collect($res->json('data.hasil'))->keyBy('baris');

        $this->assertSame(['dibuat', 'dibuat'], [$hasil[2]['status'], $hasil[3]['status']]);
        foreach ([4 => 'tanggal', 5 => 'status_pemberian', 6 => 'id_lokasi', 7 => 'id_kucing', 8 => 'id_lokasi', 9 => 'tanggal', 10 => 'id_lokasi'] as $baris => $field) {
            $this->assertSame('ditolak', $hasil[$baris]['status'], "baris {$baris}");
            $this->assertArrayHasKey($field, $hasil[$baris]['errors'], "baris {$baris}");
        }
        $this->assertSame(2, PemberianMakan::count());
        $this->assertSame('Belum', PemberianMakan::where('tanggal', '2026-10-31')->value('status_pemberian'));
    }

    public function test_duplikat_dalam_berkas_dan_terhadap_data_yang_sudah_ada_ditolak(): void
    {
        $this->feeding($this->buatKucing(), '2026-10-01', 'Tuntas');   // catatan manual (tanpa uuid) untuk kucing + tanggal ini
        PemberianMakan::create(['id_lokasi' => $this->danau->id_lokasi, 'tanggal' => '2026-10-02', 'status_pemberian' => 'Tuntas']);   // catatan lokasi manual

        $csv = "tanggal;lokasi;status\n2026-10-02;Danau;Belum\n2026-10-03;Danau;Tuntas\n2026-10-03;Danau;Belum\n";
        $hasil = collect($this->impor($csv)->assertOk()->assertJsonPath('data.ringkasan.dibuat', 1)->assertJsonPath('data.ringkasan.ditolak', 2)->json('data.hasil'))->keyBy('baris');

        $this->assertSame('ditolak', $hasil[2]['status']);   // sudah ada catatan manual
        $this->assertSame('dibuat', $hasil[3]['status']);
        $this->assertStringContainsString('sama dengan baris 3', $hasil[4]['errors']['tanggal'][0]);
    }

    public function test_pemisah_dan_judul_kolom_dideteksi_otomatis_dan_sandi_lama_dikonversi(): void
    {
        $csv = mb_convert_encoding("Tanggal\tLOKASI\tStatus\tCatatan\n2026-10-01\tDanau\tTuntas\tKucing sakit é\n", 'Windows-1252', 'UTF-8');

        $this->impor($csv)->assertOk()->assertJsonPath('data.ringkasan.dibuat', 1);

        $this->assertSame('Kucing sakit é', PemberianMakan::firstOrFail()->catatan);
    }

    public function test_berkas_tak_layak_ditolak_seluruhnya(): void
    {
        $this->impor("tanggal;status\n2026-10-01;Tuntas\n")->assertStatus(422)->assertJsonValidationErrors('berkas');           // tanpa lokasi/kode_kucing
        $this->impor("lokasi;status\nDanau;Tuntas\n")->assertStatus(422)->assertJsonValidationErrors('berkas');                  // tanpa tanggal
        $this->impor("tanggal;lokasi;status\n")->assertStatus(422)->assertJsonValidationErrors('berkas');                        // tanpa baris data
        $this->impor("tanggal;lokasi;status\n;;\n   \n")->assertStatus(422)->assertJsonValidationErrors('berkas');               // hanya baris kosong
        $this->impor("tanggal;lokasi;status\n2026-10-01;Danau;Tuntas\n", false, 'feeding.exe')->assertStatus(422)->assertJsonValidationErrors('berkas');
        $this->post('/api/admin/impor/feeding', [], $this->admin() + ['Accept' => 'application/json'])->assertStatus(422)->assertJsonValidationErrors('berkas');
        $this->assertSame(0, PemberianMakan::count());
    }

    public function test_impor_dibatasi_maksimal_2000_baris(): void
    {
        $baris = ['tanggal;lokasi;status'];
        for ($i = 0; $i < 2001; $i++) {
            $baris[] = '2026-10-01;Danau;Tuntas';
        }

        $this->impor(implode("\n", $baris)."\n")->assertStatus(422)->assertJsonValidationErrors('berkas');
        $this->assertSame(0, PemberianMakan::count());
    }

    public function test_impor_tidak_mengeksekusi_isi_berkas_sebagai_rumus_atau_html(): void
    {
        $this->impor("tanggal;lokasi;status;catatan\n2026-10-01;Danau;Tuntas;=1+1<script>x</script>\n")->assertOk();

        // Disimpan apa adanya (data, bukan rumus/HTML); penetralan terjadi saat ekspor.
        $this->assertSame('=1+1<script>x</script>', PemberianMakan::firstOrFail()->catatan);
        $b = $this->baris($this->get('/api/admin/ekspor/feeding', $this->admin())->streamedContent());
        $this->assertSame("'=1+1<script>x</script>", $b[1][7]);
    }
}
