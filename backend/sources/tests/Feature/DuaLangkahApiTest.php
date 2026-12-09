<?php

namespace Tests\Feature;

use App\Http\Controllers\AuthController;
use App\Models\AuditLog;
use App\Models\User;
use App\Services\TotpService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\TestCase;

/** Verifikasi dua langkah (TOTP) opsional untuk admin dan Super Admin. */
class DuaLangkahApiTest extends TestCase
{
    use InteractsWithApiAuth, RefreshDatabase;

    private function kodeSekarang(string $rahasia): string
    {
        $totp = app(TotpService::class);

        return $totp->kode($rahasia, intdiv(time(), TotpService::PERIODE_DETIK));
    }

    /** Daftarkan 2FA lewat API. @return array{rahasia: string, cadangan: array<int, string>, token: string} */
    private function aktifkan(User $user): array
    {
        $token = $this->tokenFor($user);

        $rahasia = $this->postJson('/api/auth/2fa/siapkan', ['password' => self::PASSWORD], $this->bearer($token))
            ->assertOk()->json('data.rahasia');

        $cadangan = $this->postJson('/api/auth/2fa/konfirmasi', ['kode' => $this->kodeSekarang($rahasia)], $this->bearer($token))
            ->assertOk()->json('data.kode_cadangan');

        return ['rahasia' => $rahasia, 'cadangan' => $cadangan, 'token' => $token];
    }

    /** Login sampai tantangan 2FA diterima. */
    private function tantangan(User $user): string
    {
        return $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => self::PASSWORD])
            ->assertOk()->assertJsonPath('data.perlu_2fa', true)->assertJsonMissingPath('data.token')
            ->json('data.tantangan');
    }

    // ---------------------------------------------------------------- algoritma

    public function test_totp_sesuai_vektor_uji_rfc_6238(): void
    {
        $totp = app(TotpService::class);
        $rahasia = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';   // base32 dari "12345678901234567890"

        $this->assertSame('287082', $totp->kode($rahasia, intdiv(59, 30)));
        $this->assertSame('081804', $totp->kode($rahasia, intdiv(1111111109, 30)));
        $this->assertSame('050471', $totp->kode($rahasia, intdiv(1111111111, 30)));

        $this->assertNotNull($totp->verifikasi($rahasia, '287082', null, 59));
        $this->assertNotNull($totp->verifikasi($rahasia, '287 082', null, 75), 'toleransi satu langkah dan spasi');
        $this->assertNull($totp->verifikasi($rahasia, '287082', null, 59 + 120), 'di luar jendela waktu');
        $this->assertNull($totp->verifikasi($rahasia, '28708', null, 59), 'bukan 6 digit');
        $this->assertNull($totp->verifikasi($rahasia, 'abcdef', null, 59));
        $this->assertNull($totp->verifikasi($rahasia, '287082', intdiv(59, 30), 59), 'counter yang sudah dipakai ditolak');
    }

    public function test_uri_otpauth_berisi_rahasia_dan_penerbit(): void
    {
        $uri = app(TotpService::class)->uri('ABCDEFGH', 'admin@uji.test');

        $this->assertStringStartsWith('otpauth://totp/MeowNesa:admin%40uji.test?', $uri);
        $this->assertStringContainsString('secret=ABCDEFGH', $uri);
        $this->assertStringContainsString('issuer=MeowNesa', $uri);
    }

    // ---------------------------------------------------------------- pendaftaran

    public function test_status_awal_belum_aktif_dan_hanya_untuk_pengurus(): void
    {
        $admin = $this->makeUser('admin');

        $this->getJson('/api/auth/2fa', $this->bearer($this->tokenFor($admin)))
            ->assertOk()->assertJsonPath('data.aktif', false)->assertJsonPath('data.sisa_kode_cadangan', 0);

        $this->getJson('/api/auth/2fa', $this->asRole('adopter'))->assertStatus(403);
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/auth/2fa')->assertStatus(401);
    }

    public function test_siapkan_butuh_password_yang_benar(): void
    {
        $token = $this->tokenFor($this->makeUser('admin'));

        $this->postJson('/api/auth/2fa/siapkan', [], $this->bearer($token))->assertStatus(422);
        $this->postJson('/api/auth/2fa/siapkan', ['password' => 'salah-sekali'], $this->bearer($token))
            ->assertStatus(422)->assertJsonPath('message', 'Password salah.');

        $res = $this->postJson('/api/auth/2fa/siapkan', ['password' => self::PASSWORD], $this->bearer($token))
            ->assertOk()->assertJsonStructure(['data' => ['rahasia', 'uri_otpauth']]);

        $this->assertStringContainsString($res->json('data.rahasia'), $res->json('data.uri_otpauth'));
    }

    public function test_konfirmasi_salah_ditolak_dan_benar_mengaktifkan_serta_memberi_kode_cadangan(): void
    {
        $admin = $this->makeUser('admin');
        $token = $this->tokenFor($admin);
        $rahasia = $this->postJson('/api/auth/2fa/siapkan', ['password' => self::PASSWORD], $this->bearer($token))->json('data.rahasia');

        $this->postJson('/api/auth/2fa/konfirmasi', ['kode' => '000000'], $this->bearer($token))->assertStatus(422);
        $this->assertFalse($admin->refresh()->duaLangkahAktif(), 'belum aktif sebelum dikonfirmasi');

        $res = $this->postJson('/api/auth/2fa/konfirmasi', ['kode' => $this->kodeSekarang($rahasia)], $this->bearer($token))
            ->assertOk()->assertJsonPath('data.aktif', true)->assertJsonPath('data.sisa_kode_cadangan', 8);

        $this->assertCount(8, $res->json('data.kode_cadangan'));
        $this->assertMatchesRegularExpression('/^[A-Z2-9]{5}-[A-Z2-9]{5}$/', $res->json('data.kode_cadangan.0'));
        $this->assertTrue($admin->refresh()->duaLangkahAktif());
        $this->assertSame(1, AuditLog::where('aktivitas', '2FA_DIAKTIFKAN')->count());
    }

    public function test_rahasia_dan_kode_cadangan_tersimpan_aman_dan_tidak_bocor(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);

        $mentah = DB::table('users')->where('id_user', $admin->id_user)->first();
        $this->assertNotSame($daftar['rahasia'], $mentah->totp_secret, 'rahasia terenkripsi di basis data');
        foreach ($daftar['cadangan'] as $kode) {
            $this->assertStringNotContainsString($kode, (string) $mentah->totp_kode_cadangan, 'kode cadangan hanya berupa hash');
        }

        foreach (['/api/auth/me', '/api/auth/2fa'] as $url) {
            $isi = $this->getJson($url, $this->bearer($daftar['token']))->assertOk()->getContent();
            $this->assertStringNotContainsString($daftar['rahasia'], $isi);
            $this->assertStringNotContainsString('totp_', $isi);
        }
        $this->assertTrue($this->getJson('/api/auth/me', $this->bearer($daftar['token']))->json('data.dua_langkah_aktif'));
    }

    public function test_siapkan_ditolak_bila_sudah_aktif(): void
    {
        $daftar = $this->aktifkan($this->makeUser('admin'));

        $this->postJson('/api/auth/2fa/siapkan', ['password' => self::PASSWORD], $this->bearer($daftar['token']))->assertStatus(422);
    }

    // ---------------------------------------------------------------- login

    public function test_login_tanpa_2fa_tidak_berubah(): void
    {
        $this->makeUser('admin');

        $this->postJson('/api/auth/login', ['email' => 'admin@uji.test', 'password' => self::PASSWORD])
            ->assertOk()->assertJsonStructure(['data' => ['token']])->assertJsonPath('data.user.dua_langkah_aktif', false);
    }

    public function test_login_dengan_2fa_butuh_kode_lalu_menerbitkan_token(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $tantangan = $this->tantangan($admin);

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => $this->kodeBerikutnya($daftar['rahasia'])])
            ->assertOk()->assertJsonPath('data.user.role', 'admin')->assertJsonStructure(['data' => ['token', 'expires_at']]);

        $this->assertGreaterThanOrEqual(1, AuditLog::where('aktivitas', 'LOGIN_2FA')->count());
    }

    /** Kode langkah berikutnya: kode langkah saat ini sudah terpakai saat konfirmasi (anti-replay), jendela ±1 menerima yang berikutnya. */
    private function kodeBerikutnya(string $rahasia): string
    {
        return app(TotpService::class)->kode($rahasia, intdiv(time(), TotpService::PERIODE_DETIK) + 1);
    }

    public function test_kode_yang_sudah_dipakai_tidak_bisa_dipakai_lagi(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $kode = $this->kodeBerikutnya($daftar['rahasia']);

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $this->tantangan($admin), 'kode' => $kode])->assertOk();
        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $this->tantangan($admin), 'kode' => $kode])
            ->assertStatus(401)->assertJsonPath('message', 'Kode verifikasi salah.');
    }

    public function test_password_benar_tanpa_kode_tidak_menghasilkan_token(): void
    {
        $admin = $this->makeUser('admin');
        $this->aktifkan($admin);
        $this->tantangan($admin);

        $this->assertSame(1, $admin->tokens()->count(), 'hanya token dari sesi pendaftaran, tidak ada token baru dari login');
    }

    public function test_kode_salah_ditolak_dan_dicatat_serta_tantangan_hangus_setelah_lima_kali(): void
    {
        $admin = $this->makeUser('admin');
        $this->aktifkan($admin);
        $tantangan = $this->tantangan($admin);

        for ($i = 1; $i <= 4; $i++) {
            $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => '000000'])
                ->assertStatus(401)->assertJsonPath('message', 'Kode verifikasi salah.');
        }
        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => '000000'])
            ->assertStatus(401)->assertJsonPath('message', 'Terlalu banyak kode salah. Silakan login ulang.');

        $this->assertFalse(Cache::has(AuthController::kunciTantangan($tantangan)), 'tantangan hangus setelah 5 kode salah');
        $this->assertSame(5, AuditLog::where('aktivitas', 'LOGIN_2FA_GAGAL')->count());
    }

    public function test_tantangan_sekali_pakai_dan_palsu_ditolak(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $tantangan = $this->tantangan($admin);
        $kode = $this->kodeBerikutnya($daftar['rahasia']);

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => $kode])->assertOk();
        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => $kode])->assertStatus(401);
        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => 'palsu', 'kode' => $kode])->assertStatus(401);
        $this->postJson('/api/auth/2fa/verifikasi', [])->assertStatus(422);
    }

    public function test_kode_cadangan_bisa_dipakai_sekali(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $cadangan = $daftar['cadangan'][0];

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $this->tantangan($admin), 'kode' => strtolower($cadangan)])
            ->assertOk()->assertJsonStructure(['data' => ['token']]);

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $this->tantangan($admin), 'kode' => $cadangan])->assertStatus(401);

        $this->getJson('/api/auth/2fa', $this->bearer($daftar['token']))->assertJsonPath('data.sisa_kode_cadangan', 7);
    }

    public function test_akun_yang_dinonaktifkan_setelah_tantangan_ditolak(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $tantangan = $this->tantangan($admin);
        $admin->update(['status_akun' => 'nonaktif']);

        $this->postJson('/api/auth/2fa/verifikasi', ['tantangan' => $tantangan, 'kode' => $this->kodeBerikutnya($daftar['rahasia'])])->assertStatus(403);
    }

    // ---------------------------------------------------------------- penonaktifan

    public function test_nonaktifkan_butuh_password_dan_kode_sah(): void
    {
        $admin = $this->makeUser('admin');
        $daftar = $this->aktifkan($admin);
        $h = $this->bearer($daftar['token']);

        $this->postJson('/api/auth/2fa/nonaktifkan', ['password' => 'salah', 'kode' => $this->kodeBerikutnya($daftar['rahasia'])], $h)->assertStatus(422);
        $this->postJson('/api/auth/2fa/nonaktifkan', ['password' => self::PASSWORD, 'kode' => '000000'], $h)->assertStatus(422);
        $this->assertTrue($admin->refresh()->duaLangkahAktif());

        $this->postJson('/api/auth/2fa/nonaktifkan', ['password' => self::PASSWORD, 'kode' => $this->kodeBerikutnya($daftar['rahasia'])], $h)
            ->assertOk()->assertJsonPath('data.aktif', false);

        $this->assertFalse($admin->refresh()->duaLangkahAktif());
        $this->assertNull(DB::table('users')->where('id_user', $admin->id_user)->value('totp_secret'));
        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => self::PASSWORD])->assertOk()->assertJsonStructure(['data' => ['token']]);
    }

    public function test_nonaktifkan_ditolak_bila_belum_aktif(): void
    {
        $token = $this->tokenFor($this->makeUser('admin'));

        $this->postJson('/api/auth/2fa/nonaktifkan', ['password' => self::PASSWORD, 'kode' => '123456'], $this->bearer($token))->assertStatus(422);
    }

    // ---------------------------------------------------------------- pemulihan

    public function test_superadmin_mereset_2fa_admin_dan_mengeluarkan_sesinya(): void
    {
        $admin = $this->makeUser('admin');
        $this->aktifkan($admin);
        $super = $this->bearer($this->tokenFor($this->makeUser('superadmin')));

        $this->postJson("/api/superadmin/users/{$admin->id_user}/reset-2fa", [], $super)
            ->assertOk()->assertJsonPath('data.dua_langkah_aktif', false);

        $this->assertFalse($admin->refresh()->duaLangkahAktif());
        $this->assertSame(0, $admin->tokens()->count());
        $this->assertSame(1, AuditLog::where('aktivitas', 'RESET_2FA')->count());
        $this->postJson('/api/auth/login', ['email' => $admin->email, 'password' => self::PASSWORD])->assertOk()->assertJsonStructure(['data' => ['token']]);
    }

    public function test_reset_2fa_hanya_untuk_admin_yang_memakainya_dan_hanya_oleh_superadmin(): void
    {
        $adminTanpa = $this->makeUser('admin', 'aktif', 'tanpa@uji.test');
        $super = $this->makeUser('superadmin');
        $adopter = $this->makeUser('adopter');
        $h = $this->bearer($this->tokenFor($super));

        $this->postJson("/api/superadmin/users/{$adminTanpa->id_user}/reset-2fa", [], $h)->assertStatus(422);
        $this->postJson("/api/superadmin/users/{$super->id_user}/reset-2fa", [], $h)->assertStatus(422);
        $this->postJson("/api/superadmin/users/{$adopter->id_user}/reset-2fa", [], $h)->assertStatus(422);
        $this->postJson('/api/superadmin/users/999999/reset-2fa', [], $h)->assertStatus(404);
        $this->postJson("/api/superadmin/users/{$adminTanpa->id_user}/reset-2fa", [], $this->asRole('admin'))->assertStatus(403);
    }

    public function test_perintah_artisan_mereset_2fa_akun(): void
    {
        $super = $this->makeUser('superadmin');
        $this->aktifkan($super);

        $this->artisan('akun:reset-2fa', ['email' => $super->email])->assertSuccessful();

        $this->assertFalse($super->refresh()->duaLangkahAktif());
        $this->assertSame(0, $super->tokens()->count());
        $this->artisan('akun:reset-2fa', ['email' => 'tidak-ada@uji.test'])->assertFailed();
    }
}
