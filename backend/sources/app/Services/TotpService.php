<?php

namespace App\Services;

/**
 * Time-based One-Time Password (RFC 6238; HMAC-SHA1, 6 digit, langkah 30 detik) yang kompatibel dengan Google
 * Authenticator, Authy, 1Password, dan sejenisnya. Tanpa pustaka luar: hanya HMAC dan Base32.
 */
class TotpService
{
    public const PERIODE_DETIK = 30;
    public const DIGIT = 6;
    /** Toleransi selisih jam: satu langkah sebelum dan sesudahnya. */
    public const JENDELA = 1;

    private const ALFABET_BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    /** Rahasia baru (160 bit, sesuai anjuran RFC 4226) dalam Base32. */
    public function buatRahasia(): string
    {
        return $this->base32Encode(random_bytes(20));
    }

    /** URI otpauth:// untuk dijadikan kode QR di frontend (QR digambar di peramban, rahasia tidak dikirim ke layanan luar). */
    public function uri(string $rahasia, string $email, string $penerbit = 'MeowNesa'): string
    {
        return sprintf(
            'otpauth://totp/%s:%s?%s',
            rawurlencode($penerbit),
            rawurlencode($email),
            http_build_query(['secret' => $rahasia, 'issuer' => $penerbit, 'algorithm' => 'SHA1', 'digits' => self::DIGIT, 'period' => self::PERIODE_DETIK], '', '&', PHP_QUERY_RFC3986)
        );
    }

    /** Kode untuk satu langkah waktu. */
    public function kode(string $rahasia, int $counter): string
    {
        $hash = hash_hmac('sha1', pack('J', $counter), $this->base32Decode($rahasia), true);
        $offset = ord($hash[19]) & 0x0F;
        $angka = ((ord($hash[$offset]) & 0x7F) << 24)
            | ((ord($hash[$offset + 1]) & 0xFF) << 16)
            | ((ord($hash[$offset + 2]) & 0xFF) << 8)
            | (ord($hash[$offset + 3]) & 0xFF);

        return str_pad((string) ($angka % (10 ** self::DIGIT)), self::DIGIT, '0', STR_PAD_LEFT);
    }

    /**
     * Periksa kode dari pengguna. Mengembalikan counter langkah yang cocok, atau null bila salah atau sudah dipakai
     * (counter harus lebih besar dari $counterTerakhir agar kode yang sama tidak bisa dipakai ulang).
     */
    public function verifikasi(string $rahasia, string $kode, ?int $counterTerakhir = null, ?int $sekarang = null): ?int
    {
        $kode = preg_replace('/\s+/', '', $kode) ?? '';
        if (! preg_match('/^\d{'.self::DIGIT.'}$/', $kode)) {
            return null;
        }

        $tengah = intdiv($sekarang ?? time(), self::PERIODE_DETIK);

        for ($counter = $tengah - self::JENDELA; $counter <= $tengah + self::JENDELA; $counter++) {
            if ($counterTerakhir !== null && $counter <= $counterTerakhir) {
                continue;
            }
            if (hash_equals($this->kode($rahasia, $counter), $kode)) {
                return $counter;
            }
        }

        return null;
    }

    private function base32Encode(string $biner): string
    {
        $bit = '';
        foreach (str_split($biner) as $b) {
            $bit .= str_pad(decbin(ord($b)), 8, '0', STR_PAD_LEFT);
        }

        $hasil = '';
        foreach (str_split($bit, 5) as $potongan) {
            $hasil .= self::ALFABET_BASE32[bindec(str_pad($potongan, 5, '0'))];
        }

        return $hasil;
    }

    private function base32Decode(string $teks): string
    {
        $bit = '';
        foreach (str_split(strtoupper(rtrim($teks, '='))) as $huruf) {
            $posisi = strpos(self::ALFABET_BASE32, $huruf);
            if ($posisi === false) {
                continue;
            }
            $bit .= str_pad(decbin($posisi), 5, '0', STR_PAD_LEFT);
        }

        $hasil = '';
        foreach (str_split($bit, 8) as $potongan) {
            if (strlen($potongan) === 8) {
                $hasil .= chr(bindec($potongan));
            }
        }

        return $hasil;
    }
}
