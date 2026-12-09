<?php

namespace Tests\Feature;

use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Tests\Concerns\InteractsWithApiAuth;
use Tests\TestCase;

/** Pengerasan lapisan umum: header, batas laju login, proxy tepercaya, dan umur token pengurus. */
class KeamananApiTest extends TestCase
{
    use InteractsWithApiAuth, RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    // ---------------------------------------------------------------- header

    public function test_respons_api_membawa_header_keamanan(): void
    {
        $res = $this->getJson('/api/auth/me', $this->bearer($this->tokenFor($this->makeUser('admin'))))->assertOk();

        $res->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'no-referrer')
            ->assertHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
        $this->assertStringContainsString('no-store', $res->headers->get('Cache-Control'));
    }

    public function test_data_pribadi_tidak_boleh_di_cache_tetapi_data_publik_tetap_bisa(): void
    {
        $privat = $this->getJson('/api/auth/me', $this->bearer($this->tokenFor($this->makeUser('admin'))));
        $this->assertStringContainsString('no-store', $privat->headers->get('Cache-Control'));

        $publik = $this->getJson('/api/info-publik')->assertOk();
        $this->assertStringContainsString('public', $publik->headers->get('Cache-Control'));
        $this->assertStringNotContainsString('no-store', $publik->headers->get('Cache-Control'));
        $this->assertNotNull($publik->headers->get('ETag'));
        $publik->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_error_api_juga_membawa_header_keamanan(): void
    {
        $this->getJson('/api/tidak-ada')->assertStatus(404)->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->getJson('/api/auth/me')->assertStatus(401)->assertHeader('X-Frame-Options', 'DENY');
    }

    // ---------------------------------------------------------------- batas laju login

    public function test_login_dibatasi_per_ip_walau_emailnya_berganti_ganti(): void
    {
        // Password spraying: satu IP mencoba banyak email, tiap email hanya sekali (lolos batas per email).
        for ($i = 1; $i <= 20; $i++) {
            $this->postJson('/api/auth/login', ['email' => "orang{$i}@uji.test"])->assertStatus(422);
        }

        $this->postJson('/api/auth/login', ['email' => 'orang21@uji.test'])->assertStatus(429);
    }

    public function test_login_dibatasi_per_email_walau_ipnya_berganti_ganti(): void
    {
        // Serangan terdistribusi ke satu akun: tiap IP hanya sekali.
        for ($i = 1; $i <= 30; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => "198.51.100.{$i}"])
                ->postJson('/api/auth/login', ['email' => 'korban@uji.test'])->assertStatus(422);
        }

        $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.200'])
            ->postJson('/api/auth/login', ['email' => 'korban@uji.test'])->assertStatus(429);
    }

    public function test_batas_laju_login_tidak_mengganggu_akun_lain(): void
    {
        for ($i = 1; $i <= 5; $i++) {
            $this->postJson('/api/auth/login', ['email' => 'target@uji.test', 'password' => 'salah'])->assertStatus(401);
        }
        $this->postJson('/api/auth/login', ['email' => 'target@uji.test', 'password' => 'salah'])->assertStatus(429);

        $this->makeUser('admin');
        $this->postJson('/api/auth/login', ['email' => 'admin@uji.test', 'password' => self::PASSWORD])->assertOk();
    }

    // ---------------------------------------------------------------- proxy tepercaya

    public function test_ip_asli_dibaca_dari_proxy_tepercaya_saja(): void
    {
        Route::middleware('api')->get('/api/_t/ip', fn (Request $r) => ['ip' => $r->ip()]);

        // Next.js di mesin yang sama meneruskan IP pengunjung lewat X-Forwarded-For.
        $this->withServerVariables(['REMOTE_ADDR' => '127.0.0.1'])
            ->getJson('/api/_t/ip', ['X-Forwarded-For' => '203.0.113.9'])->assertJsonPath('ip', '203.0.113.9');

        // Klien biasa tidak bisa memalsukan IP untuk lolos dari pembatas.
        $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.5'])
            ->getJson('/api/_t/ip', ['X-Forwarded-For' => '203.0.113.9'])->assertJsonPath('ip', '198.51.100.5');
    }

    // ---------------------------------------------------------------- umur token

    public function test_token_pengurus_berumur_pendek_dan_adopter_tetap_panjang(): void
    {
        foreach (['admin' => 60, 'superadmin' => 60, 'adopter' => 720] as $role => $menit) {
            $this->makeUser($role);
            $res = $this->postJson('/api/auth/login', ['email' => "{$role}@uji.test", 'password' => self::PASSWORD])->assertOk();

            $this->assertEqualsWithDelta(
                $menit * 60,
                Carbon::parse($res->json('data.expires_at'))->diffInSeconds(now(), true),
                5,
                "umur token {$role}",
            );
        }
    }

    public function test_token_pengurus_kedaluwarsa_setelah_satu_jam(): void
    {
        $token = $this->tokenFor($this->makeUser('admin'));
        $this->getJson('/api/auth/me', $this->bearer($token))->assertOk();

        Carbon::setTestNow(now()->addMinutes(61));

        $this->getJson('/api/auth/me', $this->bearer($token))->assertStatus(401);
    }

    public function test_perpanjangan_tidak_melewati_batas_mutlak_sesi_pengurus(): void
    {
        $user = $this->makeUser('admin');
        $mulai = now();
        $token = $this->tokenFor($user);

        // Perpanjang tiap 50 menit selama ~11 jam 40 menit: tiap kali berhasil dan masa berlakunya 60 menit.
        for ($i = 1; $i <= 14; $i++) {
            Carbon::setTestNow($mulai->copy()->addMinutes(50 * $i));
            $res = $this->postJson('/api/auth/perpanjang', [], $this->bearer($token))->assertOk();
            $token = $res->json('data.token');
        }

        // Token terakhir dipotong di batas mutlak 12 jam sejak login, bukan +60 menit (yang jatuh di 12j 40m).
        $this->assertSame(
            $mulai->copy()->addMinutes(720)->format('Y-m-d H:i'),
            Carbon::parse($res->json('data.expires_at'))->utc()->format('Y-m-d H:i'),
        );

        Carbon::setTestNow($mulai->copy()->addMinutes(721));
        $this->postJson('/api/auth/perpanjang', [], $this->bearer($token))->assertStatus(401);
    }

    public function test_perpanjangan_adopter_tetap_berumur_panjang(): void
    {
        $this->makeUser('adopter');
        $token = $this->tokenFor(\App\Models\User::where('role', 'adopter')->first());
        Carbon::setTestNow(now()->addHours(10));

        $res = $this->postJson('/api/auth/perpanjang', [], $this->bearer($token))->assertOk();

        $this->assertEqualsWithDelta(720 * 60, Carbon::parse($res->json('data.expires_at'))->diffInSeconds(now(), true), 5);
    }
}
