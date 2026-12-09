<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AuditLogger;
use App\Services\SesiLoginService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken as SanctumToken;

/**
 * Autentikasi API (MEOW-F-41, MEOW-NF-01, MEOW-NF-03).
 * Token Bearer via Laravel Sanctum. Umur token: SANCTUM_EXPIRATION untuk adopter, SANCTUM_EXPIRATION_STAF untuk
 * pengurus (lihat SesiLoginService). Akun yang mengaktifkan verifikasi dua langkah mendapat tantangan setelah
 * password benar dan baru menerima token di POST /api/auth/2fa/verifikasi.
 */
class AuthController extends Controller
{
    /** Masa berlaku tantangan 2FA (menit) dan jumlah kode salah yang diizinkan per tantangan. */
    public const TANTANGAN_MENIT = 5;
    public const TANTANGAN_MAKS_GAGAL = 5;

    public function __construct(private readonly SesiLoginService $sesi)
    {
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => ['required', 'string', 'email', 'max:150'],
            'password' => ['required', 'string', 'max:255'],
            // Nama perangkat (mis. "HP Relawan Ketintang") agar daftar sesi mudah dikenali.
            'perangkat' => ['nullable', 'string', 'max:60'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // Samakan waktu respons untuk email yang tidak terdaftar (cegah user enumeration via timing).
        if (! $user) {
            Hash::make($data['password']);
        }

        if (! $user || ! Hash::check($data['password'], $user->password_hash)) {
            AuditLogger::record($user, 'LOGIN_GAGAL', 'users', $user?->id_user);

            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.',
            ], 401);
        }

        if (! $user->isActive()) {
            AuditLogger::record($user, 'LOGIN_DITOLAK', 'users', $user->id_user);

            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan. Hubungi Super Admin.',
            ], 403);
        }

        // Naikkan hash lama ke cost saat ini bila perlu.
        if (Hash::needsRehash($user->password_hash)) {
            $user->forceFill(['password_hash' => $data['password']])->save();
        }

        $perangkat = trim((string) ($data['perangkat'] ?? '')) ?: 'api';

        // Faktor kedua: password benar belum cukup. Token baru terbit setelah kode TOTP/kode cadangan diverifikasi.
        if ($user->duaLangkahAktif()) {
            return response()->json([
                'success' => true,
                'message' => 'Masukkan kode verifikasi dua langkah.',
                'data'    => ['perlu_2fa' => true, 'tantangan' => $this->bukaTantangan($user, $perangkat), 'berlaku_menit' => self::TANTANGAN_MENIT],
            ]);
        }

        return $this->selesaikanLogin($user, $perangkat);
    }

    /** Terbitkan token dan catat login. Dipakai langsung oleh login biasa dan oleh verifikasi 2FA. */
    public function selesaikanLogin(User $user, string $perangkat, string $aktivitas = 'LOGIN'): JsonResponse
    {
        [$plain, $kedaluwarsa] = $this->sesi->terbitkan($user, $perangkat);

        AuditLogger::record($user, $aktivitas, 'users', $user->id_user);

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data'    => $this->sesi->payload($plain, $kedaluwarsa, $user),
        ]);
    }

    /**
     * Tukar token yang masih berlaku dengan token baru (masa berlaku dimulai ulang) dan cabut yang lama. Dipakai PWA
     * agar petugas lapangan yang aktif tidak perlu login ulang tiap beberapa jam. Token yang sudah kedaluwarsa tidak
     * bisa diperpanjang (harus login lagi); antrean tulis offline di HP tetap aman dan terkirim setelah login ulang.
     * Sesi pengurus punya batas mutlak sejak login: lewat dari itu harus login (dan 2FA) lagi.
     */
    public function perpanjang(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isActive()) {
            return response()->json(['success' => false, 'message' => 'Akun Anda dinonaktifkan. Hubungi Super Admin.'], 403);
        }

        $lama = $user->currentAccessToken();
        $mulai = $lama instanceof SanctumToken ? $this->sesi->mulaiSesi($lama) : now();

        if ($this->sesi->pengurus($user) && ($batas = $this->sesi->batasMutlak($mulai)) && $batas->isPast()) {
            if ($lama instanceof SanctumToken) {
                $lama->delete();
            }

            return response()->json(['success' => false, 'message' => 'Sesi sudah mencapai batas waktu. Silakan login kembali.'], 401);
        }

        [$plain, $kedaluwarsa] = $this->sesi->terbitkan($user, $lama instanceof SanctumToken ? $lama->name : 'api', $mulai);

        if ($lama instanceof SanctumToken) {
            $lama->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Token diperpanjang.',
            'data'    => $this->sesi->payload($plain, $kedaluwarsa, $user),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user->currentAccessToken();

        if ($token instanceof SanctumToken) {
            $token->delete();
        }

        AuditLogger::record($user, 'LOGOUT', 'users', $user->id_user);

        return response()->json(['success' => true, 'message' => 'Logout berhasil.']);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isActive()) {
            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan. Hubungi Super Admin.',
            ], 403);
        }

        $token = $user->currentAccessToken();

        return response()->json([
            'success' => true,
            'data'    => $this->sesi->profil($user) + [
                // Kapan token ini berakhir (null = tidak kedaluwarsa), supaya PWA tahu kapan perlu memperpanjang.
                'token_kedaluwarsa_pada' => $token instanceof SanctumToken ? $token->expires_at?->toIso8601String() : null,
            ],
        ]);
    }

    /** Simpan tantangan 2FA sekali pakai di cache (hanya hash-nya yang jadi kunci) dan kembalikan nilai mentahnya. */
    private function bukaTantangan(User $user, string $perangkat): string
    {
        $tantangan = Str::random(48);

        Cache::put(self::kunciTantangan($tantangan), ['id_user' => $user->id_user, 'perangkat' => $perangkat, 'gagal' => 0], now()->addMinutes(self::TANTANGAN_MENIT));

        return $tantangan;
    }

    public static function kunciTantangan(string $tantangan): string
    {
        return '2fa:tantangan:'.hash('sha256', $tantangan);
    }
}
