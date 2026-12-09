<?php

namespace App\Services;

use App\Models\User;
use Carbon\Carbon;
use Laravel\Sanctum\PersonalAccessToken;

/**
 * Penerbitan token login dan aturan umurnya.
 *
 * Pengurus (admin dan Super Admin) memegang kewenangan besar, jadi tokennya berumur pendek (SANCTUM_EXPIRATION_STAF,
 * bawaan 60 menit) dan hanya bisa diperpanjang sampai batas mutlak sesi (SANCTUM_SESI_STAF_MAKS, bawaan 12 jam sejak
 * login). Adopter memakai SANCTUM_EXPIRATION. Waktu mulai sesi dibawa di kemampuan token (`mulai:<epoch>`) sehingga
 * tetap sama sepanjang rantai perpanjangan.
 */
class SesiLoginService
{
    private const AWALAN_MULAI = 'mulai:';

    public function pengurus(User $user): bool
    {
        return in_array($user->role, [User::ROLE_ADMIN, User::ROLE_SUPERADMIN], true);
    }

    /** @return array{0: string, 1: Carbon|null} token mentah dan waktu kedaluwarsanya */
    public function terbitkan(User $user, string $nama = 'api', ?Carbon $mulai = null): array
    {
        $mulai ??= now();
        $menit = $this->pengurus($user) ? (int) config('sanctum.expiration_staf') : (int) config('sanctum.expiration');
        $kedaluwarsa = $menit > 0 ? now()->addMinutes($menit) : null;

        if ($this->pengurus($user)) {
            $batas = $this->batasMutlak($mulai);
            if ($batas && ($kedaluwarsa === null || $kedaluwarsa->greaterThan($batas))) {
                $kedaluwarsa = $batas;
            }
        }

        $token = $user->createToken($nama, ['*', self::AWALAN_MULAI.$mulai->getTimestamp()], $kedaluwarsa);

        return [$token->plainTextToken, $kedaluwarsa];
    }

    /** Kapan sesi ini pertama kali dimulai (login), terlepas dari berapa kali diperpanjang. */
    public function mulaiSesi(PersonalAccessToken $token): Carbon
    {
        foreach ((array) $token->abilities as $kemampuan) {
            if (is_string($kemampuan) && str_starts_with($kemampuan, self::AWALAN_MULAI)) {
                return Carbon::createFromTimestamp((int) substr($kemampuan, strlen(self::AWALAN_MULAI)));
            }
        }

        return $token->created_at ?? now();
    }

    /** Batas mutlak sesi pengurus sejak login; null bila dinonaktifkan (0). */
    public function batasMutlak(Carbon $mulai): ?Carbon
    {
        $menit = (int) config('sanctum.sesi_staf_maks');

        return $menit > 0 ? $mulai->copy()->addMinutes($menit) : null;
    }

    /** @return array<string, mixed> */
    public function payload(string $plain, ?Carbon $kedaluwarsa, User $user): array
    {
        return [
            'token'      => $plain,
            'token_type' => 'Bearer',
            'expires_at' => $kedaluwarsa?->toIso8601String(),
            'user'       => $this->profil($user),
        ];
    }

    /** @return array<string, mixed> */
    public function profil(User $user): array
    {
        return [
            'id_user'          => $user->id_user,
            'nama'             => $user->nama,
            'email'            => $user->email,
            'role'             => $user->role,
            'status_akun'      => $user->status_akun,
            'akses'            => $user->akses(),
            'dua_langkah_aktif' => $user->duaLangkahAktif(),
        ];
    }
}
