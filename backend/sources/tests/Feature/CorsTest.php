<?php

namespace Tests\Feature;

use Tests\TestCase;

/** CORS dibatasi ke domain frontend (dev-frontend-15); bawaan framework membuka semua origin. */
class CorsTest extends TestCase
{
    public function test_origin_frontend_diizinkan(): void
    {
        config(['cors.allowed_origins' => ['https://meownesa.example']]);

        $this->withHeaders(['Origin' => 'https://meownesa.example'])
            ->getJson('/api/kampus')
            ->assertHeader('Access-Control-Allow-Origin', 'https://meownesa.example');
    }

    public function test_origin_lain_tidak_diizinkan(): void
    {
        config(['cors.allowed_origins' => ['https://meownesa.example']]);

        // Dengan satu origin terdaftar, pustaka CORS membalas dengan origin terdaftar itu (bukan origin penelepon),
        // sehingga peramban menolak origin lain. Yang tidak boleh: "*" atau memantulkan origin penelepon.
        $nilai = $this->withHeaders(['Origin' => 'https://jahat.example'])->getJson('/api/kampus')->headers->get('Access-Control-Allow-Origin');

        $this->assertNotSame('*', $nilai);
        $this->assertNotSame('https://jahat.example', $nilai);
    }

    public function test_preflight_dari_origin_lain_tidak_diizinkan(): void
    {
        config(['cors.allowed_origins' => ['https://meownesa.example']]);

        $nilai = $this->call('OPTIONS', '/api/auth/login', [], [], [], [
            'HTTP_ORIGIN' => 'https://jahat.example',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'POST',
        ])->headers->get('Access-Control-Allow-Origin');

        $this->assertNotSame('*', $nilai);
        $this->assertNotSame('https://jahat.example', $nilai);
    }

    public function test_bawaan_mengikuti_frontend_url(): void
    {
        $this->assertContains(rtrim((string) config('app.frontend_url'), '/'), config('cors.allowed_origins'));
    }
}
