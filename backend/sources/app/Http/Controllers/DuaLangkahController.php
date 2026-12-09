<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AuditLogger;
use App\Services\DuaLangkahService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;

/**
 * Verifikasi dua langkah (TOTP) opsional untuk admin dan Super Admin.
 *
 * Alur pendaftaran (butuh login dan password): siapkan -> pindai/masukkan rahasia di aplikasi autentikator ->
 * konfirmasi dengan kode pertama -> simpan kode cadangan. Setelah aktif, login mengembalikan tantangan dan token baru
 * terbit di `verifikasi`. Mematikan 2FA butuh password dan kode yang sah. Super Admin dapat mereset 2FA admin yang
 * kehilangan perangkatnya (SuperAdminController::reset2fa); reset akun Super Admin lewat `php artisan akun:reset-2fa`.
 */
class DuaLangkahController extends Controller
{
    public function __construct(private readonly DuaLangkahService $dua, private readonly AuthController $auth)
    {
    }

    public function status(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json(['success' => true, 'data' => $this->ringkas($user)]);
    }

    /** Mulai pendaftaran: rahasia baru (belum aktif) dan URI otpauth untuk kode QR. */
    public function siapkan(Request $request): JsonResponse
    {
        $user = $request->user();
        $request->validate(['password' => ['required', 'string', 'max:255']]);

        if ($salah = $this->passwordSalah($request, $user)) {
            return $salah;
        }
        if ($user->duaLangkahAktif()) {
            return $this->tolak('Verifikasi dua langkah sudah aktif. Nonaktifkan dulu bila ingin mendaftarkan ulang.');
        }

        $siap = $this->dua->siapkan($user);

        return response()->json([
            'success' => true,
            'message' => 'Pindai kode QR di aplikasi autentikator, lalu masukkan kode 6 digit untuk mengonfirmasi.',
            'data'    => ['rahasia' => $siap['rahasia'], 'uri_otpauth' => $siap['uri']],
        ]);
    }

    /** Konfirmasi dengan kode pertama; kode cadangan ditampilkan SEKALI di sini. */
    public function konfirmasi(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate(['kode' => ['required', 'string', 'max:20']]);

        if ($user->duaLangkahAktif()) {
            return $this->tolak('Verifikasi dua langkah sudah aktif.');
        }

        $cadangan = $this->dua->konfirmasi($user, $data['kode']);
        if ($cadangan === null) {
            AuditLogger::record($user, '2FA_KONFIRMASI_GAGAL', 'users', $user->id_user);

            return $this->tolak('Kode salah atau pendaftaran belum dimulai. Periksa jam perangkat Anda lalu coba lagi.');
        }

        AuditLogger::record($user, '2FA_DIAKTIFKAN', 'users', $user->id_user);

        return response()->json([
            'success' => true,
            'message' => 'Verifikasi dua langkah aktif. Simpan kode cadangan di tempat aman: setiap kode hanya berlaku sekali dan tidak akan ditampilkan lagi.',
            'data'    => ['kode_cadangan' => $cadangan] + $this->ringkas($user->refresh()),
        ]);
    }

    /** Matikan 2FA: butuh password DAN kode yang sah (TOTP atau cadangan). */
    public function nonaktifkan(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'password' => ['required', 'string', 'max:255'],
            'kode'     => ['required', 'string', 'max:20'],
        ]);

        if (! $user->duaLangkahAktif()) {
            return $this->tolak('Verifikasi dua langkah belum aktif.');
        }
        if ($salah = $this->passwordSalah($request, $user)) {
            return $salah;
        }
        if (! $this->dua->periksa($user, $data['kode'])) {
            AuditLogger::record($user, '2FA_NONAKTIF_GAGAL', 'users', $user->id_user);

            return $this->tolak('Kode verifikasi salah.');
        }

        $this->dua->nonaktifkan($user);
        AuditLogger::record($user, '2FA_DINONAKTIFKAN', 'users', $user->id_user);

        return response()->json(['success' => true, 'message' => 'Verifikasi dua langkah dinonaktifkan.', 'data' => $this->ringkas($user->refresh())]);
    }

    /**
     * Langkah kedua login (publik, dibatasi throttle). Tantangan sekali pakai berumur 5 menit dan hangus setelah
     * 5 kode salah; kegagalan dan keberhasilan dicatat di audit log.
     */
    public function verifikasi(Request $request): JsonResponse
    {
        $data = $request->validate([
            'tantangan' => ['required', 'string', 'max:100'],
            'kode'      => ['required', 'string', 'max:20'],
        ]);

        $kunci = AuthController::kunciTantangan($data['tantangan']);
        $tantangan = Cache::get($kunci);
        $user = is_array($tantangan) ? User::find($tantangan['id_user'] ?? 0) : null;

        if (! $user || ! $user->duaLangkahAktif()) {
            return response()->json(['success' => false, 'message' => 'Tantangan tidak valid atau sudah kedaluwarsa. Silakan login ulang.'], 401);
        }
        if (! $user->isActive()) {
            Cache::forget($kunci);

            return response()->json(['success' => false, 'message' => 'Akun Anda dinonaktifkan. Hubungi Super Admin.'], 403);
        }

        if (! $this->dua->periksa($user, $data['kode'])) {
            AuditLogger::record($user, 'LOGIN_2FA_GAGAL', 'users', $user->id_user);

            $tantangan['gagal'] = (int) ($tantangan['gagal'] ?? 0) + 1;
            if ($tantangan['gagal'] >= AuthController::TANTANGAN_MAKS_GAGAL) {
                Cache::forget($kunci);

                return response()->json(['success' => false, 'message' => 'Terlalu banyak kode salah. Silakan login ulang.'], 401);
            }
            Cache::put($kunci, $tantangan, now()->addMinutes(AuthController::TANTANGAN_MENIT));

            return response()->json(['success' => false, 'message' => 'Kode verifikasi salah.'], 401);
        }

        Cache::forget($kunci);   // sekali pakai

        return $this->auth->selesaikanLogin($user, (string) ($tantangan['perangkat'] ?? 'api'), 'LOGIN_2FA');
    }

    /** @return array<string, mixed> */
    private function ringkas(User $user): array
    {
        return [
            'aktif'               => $user->duaLangkahAktif(),
            'diaktifkan_pada'     => $user->totp_dikonfirmasi_pada?->setTimezone('Asia/Jakarta')->toIso8601String(),
            'sisa_kode_cadangan'  => $user->duaLangkahAktif() ? $this->dua->sisaKodeCadangan($user) : 0,
        ];
    }

    private function passwordSalah(Request $request, User $user): ?JsonResponse
    {
        if (Hash::check((string) $request->input('password'), $user->password_hash)) {
            return null;
        }

        AuditLogger::record($user, '2FA_PASSWORD_SALAH', 'users', $user->id_user);

        return response()->json([
            'success' => false,
            'message' => 'Password salah.',
            'errors'  => ['password' => ['Password salah.']],
        ], 422);
    }

    private function tolak(string $pesan): JsonResponse
    {
        return response()->json(['success' => false, 'message' => $pesan], 422);
    }
}
