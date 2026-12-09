<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Middleware\TrustProxies;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Request as SymfonyRequest;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Kunci pembatas laju per email + IP. Email yang bukan teks (mis. email[]=x) dianggap kosong agar permintaan
        // salah bentuk tetap sampai ke validasi (422) alih-alih membuat pembatas melempar galat (500).
        $kunciEmailIp = fn (Request $request) => Str::lower(is_string($request->input('email')) ? $request->input('email') : '').'|'.$request->ip();

        // Percobaan login, tiga lapis: 5x/menit per email+IP (brute force satu akun), 20x/menit per IP (password
        // spraying lintas email dari satu sumber), dan 30x/jam per email (serangan terdistribusi ke satu akun).
        RateLimiter::for('login', fn (Request $request) => [
            Limit::perMinute(5)->by('lp:'.$kunciEmailIp($request)),
            Limit::perMinute(20)->by('li:'.$request->ip()),
            Limit::perHour(30)->by('le:'.Str::lower(is_string($request->input('email')) ? $request->input('email') : '')),
        ]);

        // Langkah kedua login (kode 2FA): per tantangan (cegah menebak 6 digit) dan per IP.
        RateLimiter::for('verifikasi-2fa', fn (Request $request) => [
            Limit::perMinute(5)->by('t:'.hash('sha256', is_string($request->input('tantangan')) ? $request->input('tantangan') : '')),
            Limit::perMinute(20)->by('i:'.$request->ip()),
        ]);

        // Batas umum seluruh API: longgar untuk pemakaian normal (termasuk jaringan kampus yang berbagi satu IP),
        // tetapi menahan pemindaian dan banjir permintaan. Pengguna masuk dihitung per akun, tamu per IP.
        RateLimiter::for('api', fn (Request $request) => $request->user()
            ? Limit::perMinute(300)->by('u:'.$request->user()->getAuthIdentifier())
            : Limit::perMinute(300)->by('g:'.$request->ip()));

        // Percayai proxy (Next.js yang meneruskan /api/*) agar IP asli pengunjung terbaca untuk semua pembatas di atas.
        // Tanpa ini semua pengunjung tampak berasal dari satu IP: pembatas per-IP menjadi tidak adil atau tidak berguna.
        TrustProxies::at(array_values(array_filter(array_map('trim', explode(',', (string) config('app.trusted_proxies'))))));
        TrustProxies::withHeaders(SymfonyRequest::HEADER_X_FORWARDED_FOR | SymfonyRequest::HEADER_X_FORWARDED_PROTO);

        // Formulir adopsi publik (tanpa akun): batasi per IP agar tidak dibanjiri pengajuan palsu.
        // Cukup longgar untuk jaringan kampus yang berbagi satu IP; duplikat per pelamar dicegah di aplikasi.
        RateLimiter::for('adopsi-tulis', fn (Request $request) => Limit::perHour(30)->by($request->ip()));

        // Ganti password sendiri: butuh password lama, jadi batasi tebakan per akun.
        RateLimiter::for('ubah-password', fn (Request $request) => Limit::perMinute(5)->by((string) ($request->user()?->id_user ?? $request->ip())));

        // Minta tautan reset password (publik): per email+IP dan per IP, agar tidak dipakai membanjiri kotak masuk orang lain.
        RateLimiter::for('lupa-password', fn (Request $request) => [
            Limit::perMinute(3)->by($kunciEmailIp($request)),
            Limit::perHour(10)->by($request->ip()),
        ]);

        // Laporan kondisi dari adopter: cukup longgar untuk kabar mingguan, cukup ketat untuk mencegah banjir ke admin.
        RateLimiter::for('laporan-adopter', fn (Request $request) => Limit::perDay(10)->by((string) ($request->user()?->id_user ?? $request->ip())));

        // Perpanjang token (HP lapangan): longgar karena dipanggil berkala, tetapi tetap dibatasi per akun.
        RateLimiter::for('perpanjang', fn (Request $request) => Limit::perMinute(20)->by((string) ($request->user()?->id_user ?? $request->ip())));

        // Pelacakan status: kode berentropi tinggi, namun tetap dibatasi agar tidak bisa ditebak massal.
        RateLimiter::for('adopsi-tracking', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
    }
}
