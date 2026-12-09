<?php

namespace App\Services;

use App\Models\User;

/**
 * Pengelolaan verifikasi dua langkah (TOTP) per akun: pendaftaran, konfirmasi, pemeriksaan kode, kode cadangan, dan
 * penonaktifan. Rahasia disimpan terenkripsi (cast `encrypted`), kode cadangan hanya berupa hash HMAC (kode mentah
 * ditampilkan sekali saat dibuat), dan counter terakhir mencegah kode yang sama dipakai dua kali.
 */
class DuaLangkahService
{
    public const JUMLAH_KODE_CADANGAN = 8;

    /** Tanpa huruf/angka yang mudah tertukar (0/O, 1/I/L). */
    private const ALFABET_CADANGAN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    public function __construct(private readonly TotpService $totp)
    {
    }

    /** Buat rahasia baru yang belum aktif (menimpa pendaftaran yang belum selesai). @return array{rahasia: string, uri: string} */
    public function siapkan(User $user): array
    {
        $rahasia = $this->totp->buatRahasia();

        $user->forceFill([
            'totp_secret'            => $rahasia,
            'totp_dikonfirmasi_pada' => null,
            'totp_counter_terakhir'  => null,
            'totp_kode_cadangan'     => null,
        ])->save();

        return ['rahasia' => $rahasia, 'uri' => $this->totp->uri($rahasia, $user->email)];
    }

    /**
     * Konfirmasi pendaftaran dengan kode pertama dari aplikasi autentikator.
     *
     * @return array<int, string>|null kode cadangan mentah (hanya ditampilkan sekali), atau null bila kode salah
     */
    public function konfirmasi(User $user, string $kode): ?array
    {
        if ($user->totp_secret === null || $user->totp_dikonfirmasi_pada !== null) {
            return null;
        }

        $counter = $this->totp->verifikasi($user->totp_secret, $kode);
        if ($counter === null) {
            return null;
        }

        $mentah = $this->buatKodeCadangan();

        $user->forceFill([
            'totp_dikonfirmasi_pada' => now(),
            'totp_counter_terakhir'  => $counter,
            'totp_kode_cadangan'     => array_map($this->hash(...), $mentah),
        ])->save();

        return $mentah;
    }

    /**
     * Periksa kode TOTP 6 digit atau kode cadangan. Kode TOTP hanya sekali pakai; kode cadangan dihapus begitu dipakai.
     * Mengembalikan true bila sah.
     */
    public function periksa(User $user, string $kode): bool
    {
        if (! $user->duaLangkahAktif()) {
            return false;
        }

        $kode = trim($kode);

        if (preg_match('/^\s*\d[\d\s]*$/', $kode)) {
            $counter = $this->totp->verifikasi($user->totp_secret, $kode, $user->totp_counter_terakhir);
            if ($counter === null) {
                return false;
            }
            $user->forceFill(['totp_counter_terakhir' => $counter])->save();

            return true;
        }

        return $this->pakaiKodeCadangan($user, $kode);
    }

    public function nonaktifkan(User $user): void
    {
        $user->forceFill([
            'totp_secret'            => null,
            'totp_dikonfirmasi_pada' => null,
            'totp_counter_terakhir'  => null,
            'totp_kode_cadangan'     => null,
        ])->save();
    }

    public function sisaKodeCadangan(User $user): int
    {
        return count((array) $user->totp_kode_cadangan);
    }

    private function pakaiKodeCadangan(User $user, string $kode): bool
    {
        $hash = $this->hash($kode);
        $daftar = (array) $user->totp_kode_cadangan;

        foreach ($daftar as $i => $tersimpan) {
            if (hash_equals((string) $tersimpan, $hash)) {
                unset($daftar[$i]);
                $user->forceFill(['totp_kode_cadangan' => array_values($daftar)])->save();

                return true;
            }
        }

        return false;
    }

    /** @return array<int, string> contoh: K7M2P-9XQ4D */
    private function buatKodeCadangan(): array
    {
        $kode = [];
        for ($i = 0; $i < self::JUMLAH_KODE_CADANGAN; $i++) {
            $acak = '';
            for ($j = 0; $j < 10; $j++) {
                $acak .= self::ALFABET_CADANGAN[random_int(0, strlen(self::ALFABET_CADANGAN) - 1)];
            }
            $kode[] = substr($acak, 0, 5).'-'.substr($acak, 5);
        }

        return $kode;
    }

    /** Hash HMAC berkunci APP_KEY; masukan dinormalkan agar huruf kecil dan tanpa tanda hubung tetap diterima. */
    private function hash(string $kode): string
    {
        $normal = strtoupper(str_replace(['-', ' '], '', $kode));

        return hash_hmac('sha256', $normal, (string) config('app.key'));
    }
}
