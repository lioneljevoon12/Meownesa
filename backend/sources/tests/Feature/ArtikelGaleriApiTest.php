<?php

namespace Tests\Feature;

use App\Models\Artikel;
use App\Models\ArtikelFoto;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\TestCase;

/** Galeri foto dokumentasi artikel dan nama penulis/kontributor (CMS artikel, MEOW-F-34 s/d 37). */
class ArtikelGaleriApiTest extends TestCase
{
    use InteractsWithApiAuth, RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('artikel_thumbnail');
        $this->admin = $this->makeUser('admin', 'aktif', 'galeri@uji.test');
    }

    private function artikel(array $o = []): Artikel
    {
        static $n = 0;
        $n++;

        return Artikel::create($o + [
            'id_user'             => $this->admin->id_user,
            'judul'               => "Artikel Galeri {$n}",
            'slug'                => "artikel-galeri-{$n}",
            'kategori'            => 'Informasi Kegiatan',
            'isi'                 => "Isi artikel galeri nomor {$n} yang cukup panjang untuk validasi.",
            'status_publikasi'    => 'PUBLISHED',
            'tanggal_dibuat'      => '2026-11-01',
            'tanggal_diterbitkan' => '2026-11-01',
        ]);
    }

    private function h(): array
    {
        return $this->asRole('admin') + ['Accept' => 'application/json'];
    }

    private function unggah(Artikel $a, string $nama = 'f.jpg', ?string $keterangan = null)
    {
        return $this->post("/api/admin/artikel/{$a->id_artikel}/foto", array_filter([
            'foto'       => UploadedFile::fake()->image($nama, 800, 600),
            'keterangan' => $keterangan,
        ]), $this->h());
    }

    // ------------------------------------------------------------ penulis

    public function test_nama_penulis_disimpan_ditampilkan_publik_dan_bisa_dikosongkan(): void
    {
        $res = $this->postJson('/api/admin/artikel', [
            'judul' => 'Kegiatan Sterilisasi Massal', 'kategori' => 'Informasi Kegiatan', 'status_publikasi' => 'PUBLISHED',
            'isi' => 'Dokumentasi kegiatan sterilisasi massal kucing kampus bersama dokter hewan.',
            'nama_penulis' => '  Divisi Kesehatan Satwa  ',
        ], $this->h())->assertCreated()->assertJsonPath('data.nama_penulis', 'Divisi Kesehatan Satwa');

        $slug = $res->json('data.slug');
        $this->getJson("/api/artikel/{$slug}")->assertOk()->assertJsonPath('data.nama_penulis', 'Divisi Kesehatan Satwa');

        $id = $res->json('data.id_artikel');
        $this->putJson("/api/admin/artikel/{$id}", ['nama_penulis' => null], $this->h())->assertOk()->assertJsonPath('data.nama_penulis', null);
        $this->getJson("/api/artikel/{$slug}")->assertOk()->assertJsonPath('data.nama_penulis', null);
    }

    public function test_nama_penulis_terlalu_panjang_ditolak(): void
    {
        $this->postJson('/api/admin/artikel', [
            'judul' => 'Judul Cukup Panjang', 'kategori' => 'Cerita Kucing',
            'isi' => 'Isi artikel yang cukup panjang untuk lolos validasi minimal.', 'nama_penulis' => str_repeat('a', 101),
        ], $this->h())->assertStatus(422)->assertJsonValidationErrors('nama_penulis');
    }

    // ------------------------------------------------------------ galeri: tambah

    public function test_menambah_foto_berurutan_dengan_keterangan_dan_tampil_di_detail_publik(): void
    {
        $a = $this->artikel();

        $this->unggah($a, 'satu.png', '  Petugas memberi makan  ')->assertCreated()
            ->assertJsonPath('data.jumlah_foto', 1)->assertJsonPath('data.galeri.0.keterangan', 'Petugas memberi makan');
        $res = $this->unggah($a, 'dua.jpg')->assertCreated()->assertJsonPath('data.jumlah_foto', 2);

        $galeri = $res->json('data.galeri');
        $this->assertSame([1, 2], array_column($galeri, 'urutan'));
        $this->assertNull($galeri[1]['keterangan']);
        $this->assertStringStartsWith('http://localhost/images/artikel/upload/foto-', $galeri[0]['url']);

        $path = ArtikelFoto::orderBy('urutan')->firstOrFail()->foto_url;
        [, , $tipe] = getimagesizefromstring(Storage::disk('artikel_thumbnail')->get('upload/'.basename($path)));
        $this->assertSame(IMAGETYPE_JPEG, $tipe);                      // PNG di-encode ulang, EXIF dibuang

        $publik = $this->getJson("/api/artikel/{$a->slug}")->assertOk();
        $this->assertCount(2, $publik->json('data.galeri'));
        $this->assertSame(['id_artikel_foto', 'url', 'keterangan', 'urutan'], array_keys($publik->json('data.galeri.0')));
        $this->assertSame(2, AuditLog::where('aktivitas', 'TAMBAH_FOTO_GALERI')->where('id_data', $a->id_artikel)->count());

        // Daftar admin memuat jumlah foto, daftar publik tidak membawa galeri.
        $this->getJson('/api/admin/artikel', $this->h())->assertOk()->assertJsonPath('data.0.jumlah_foto', 2);
        $this->assertArrayNotHasKey('galeri', $this->getJson('/api/artikel')->json('data.0'));
    }

    public function test_foto_tidak_valid_ditolak_tanpa_berkas_yatim(): void
    {
        $a = $this->artikel();

        foreach ([
            UploadedFile::fake()->create('catatan.txt', 10, 'text/plain'),
            UploadedFile::fake()->createWithContent('palsu.jpg', '<?php echo 1;'),
            UploadedFile::fake()->image('kecil.png', 100, 100),
            UploadedFile::fake()->create('besar.jpg', 6000, 'image/jpeg'),
        ] as $berkas) {
            $this->post("/api/admin/artikel/{$a->id_artikel}/foto", ['foto' => $berkas], $this->h())->assertStatus(422)->assertJsonValidationErrors('foto');
        }
        $this->post("/api/admin/artikel/{$a->id_artikel}/foto", [], $this->h())->assertStatus(422)->assertJsonValidationErrors('foto');
        $this->post("/api/admin/artikel/{$a->id_artikel}/foto", [
            'foto' => UploadedFile::fake()->image('ok.jpg', 400, 400), 'keterangan' => str_repeat('k', 201),
        ], $this->h())->assertStatus(422)->assertJsonValidationErrors('keterangan');

        $this->assertSame(0, ArtikelFoto::count());
        $this->assertSame([], Storage::disk('artikel_thumbnail')->allFiles());
    }

    public function test_galeri_dibatasi_dua_belas_foto(): void
    {
        $a = $this->artikel();
        for ($i = 0; $i < Artikel::MAKS_FOTO_GALERI; $i++) {
            $this->unggah($a)->assertCreated();
        }

        $this->unggah($a)->assertStatus(422)->assertJsonValidationErrors('foto');
        $this->assertSame(Artikel::MAKS_FOTO_GALERI, $a->foto()->count());
        $this->assertCount(Artikel::MAKS_FOTO_GALERI, Storage::disk('artikel_thumbnail')->allFiles());
    }

    public function test_artikel_tidak_ada_menjawab_404(): void
    {
        $this->post('/api/admin/artikel/9999/foto', ['foto' => UploadedFile::fake()->image('a.jpg', 400, 400)], $this->h())->assertNotFound();
    }

    // ------------------------------------------------------------ galeri: keterangan, hapus, urutan

    public function test_ubah_keterangan_dan_kosongkan(): void
    {
        $a = $this->artikel();
        $this->unggah($a, 'a.jpg', 'Awal')->assertCreated();
        $f = $a->foto()->firstOrFail();

        $this->putJson("/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}", ['keterangan' => 'Sesudah ubah'], $this->h())
            ->assertOk()->assertJsonPath('data.galeri.0.keterangan', 'Sesudah ubah');
        $this->putJson("/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}", ['keterangan' => '   '], $this->h())
            ->assertOk()->assertJsonPath('data.galeri.0.keterangan', null);
        $this->putJson("/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}", [], $this->h())->assertStatus(422)->assertJsonValidationErrors('keterangan');
    }

    public function test_foto_artikel_lain_tidak_bisa_diubah_atau_dihapus(): void
    {
        $a = $this->artikel();
        $b = $this->artikel();
        $this->unggah($b)->assertCreated();
        $milikB = $b->foto()->firstOrFail();

        $this->putJson("/api/admin/artikel/{$a->id_artikel}/foto/{$milikB->id_artikel_foto}", ['keterangan' => 'x'], $this->h())->assertNotFound();
        $this->deleteJson("/api/admin/artikel/{$a->id_artikel}/foto/{$milikB->id_artikel_foto}", [], $this->h())->assertNotFound();
        $this->assertSame(1, ArtikelFoto::count());
    }

    public function test_hapus_foto_menghapus_berkasnya(): void
    {
        $a = $this->artikel();
        $this->unggah($a)->assertCreated();
        $this->unggah($a)->assertCreated();
        $f = $a->foto()->firstOrFail();
        $nama = basename($f->foto_url);

        $this->deleteJson("/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}", [], $this->h())
            ->assertOk()->assertJsonPath('data.jumlah_foto', 1);

        Storage::disk('artikel_thumbnail')->assertMissing('upload/'.$nama);
        $this->assertCount(1, Storage::disk('artikel_thumbnail')->allFiles());
        $this->assertSame(1, AuditLog::where('aktivitas', 'HAPUS_FOTO_GALERI')->count());
    }

    public function test_urutan_galeri_bisa_disusun_ulang(): void
    {
        $a = $this->artikel();
        foreach (['satu', 'dua', 'tiga'] as $ket) {
            $this->unggah($a, 'x.jpg', $ket)->assertCreated();
        }
        $ids = $a->foto()->pluck('id_artikel_foto')->all();

        $res = $this->putJson("/api/admin/artikel/{$a->id_artikel}/urutan-foto", ['urutan' => [$ids[2], $ids[0], $ids[1]]], $this->h())->assertOk();
        $this->assertSame(['tiga', 'satu', 'dua'], array_column($res->json('data.galeri'), 'keterangan'));
        $this->assertSame(['tiga', 'satu', 'dua'], array_column($this->getJson("/api/artikel/{$a->slug}")->json('data.galeri'), 'keterangan'));
    }

    public function test_urutan_harus_memuat_semua_foto_artikel_itu_saja(): void
    {
        $a = $this->artikel();
        $b = $this->artikel();
        $this->unggah($a)->assertCreated();
        $this->unggah($a)->assertCreated();
        $this->unggah($b)->assertCreated();
        $idA = $a->foto()->pluck('id_artikel_foto')->all();
        $idB = $b->foto()->pluck('id_artikel_foto')->all();
        $uri = "/api/admin/artikel/{$a->id_artikel}/urutan-foto";

        $this->putJson($uri, ['urutan' => [$idA[0]]], $this->h())->assertStatus(422)->assertJsonValidationErrors('urutan');           // kurang
        $this->putJson($uri, ['urutan' => [$idA[0], $idB[0]]], $this->h())->assertStatus(422)->assertJsonValidationErrors('urutan');   // foto artikel lain
        $this->putJson($uri, ['urutan' => [$idA[0], $idA[0]]], $this->h())->assertStatus(422);                                       // dobel
        $this->putJson($uri, [], $this->h())->assertStatus(422)->assertJsonValidationErrors('urutan');
    }

    public function test_menghapus_artikel_menghapus_semua_foto_galerinya(): void
    {
        $a = $this->artikel();
        $this->unggah($a)->assertCreated();
        $this->unggah($a)->assertCreated();
        $this->assertCount(2, Storage::disk('artikel_thumbnail')->allFiles());

        $this->deleteJson("/api/admin/artikel/{$a->id_artikel}", [], $this->h())->assertOk();

        $this->assertSame(0, ArtikelFoto::count());
        $this->assertSame([], Storage::disk('artikel_thumbnail')->allFiles());
    }

    public function test_endpoint_galeri_hanya_untuk_admin(): void
    {
        $a = $this->artikel();
        $this->unggah($a)->assertCreated();
        $f = $a->foto()->firstOrFail();
        $rute = [
            ['post', "/api/admin/artikel/{$a->id_artikel}/foto"],
            ['putJson', "/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}"],
            ['deleteJson', "/api/admin/artikel/{$a->id_artikel}/foto/{$f->id_artikel_foto}"],
            ['putJson', "/api/admin/artikel/{$a->id_artikel}/urutan-foto"],
        ];

        foreach ($rute as [$metode, $uri]) {
            $this->app['auth']->forgetGuards();
            $this->$metode($uri, [], ['Accept' => 'application/json'])->assertStatus(401);
            $this->$metode($uri, [], $this->asRole('superadmin') + ['Accept' => 'application/json'])->assertStatus(403);
            $this->$metode($uri, [], $this->asRole('adopter') + ['Accept' => 'application/json'])->assertStatus(403);
        }

        $this->assertSame(1, ArtikelFoto::count());
    }
}
