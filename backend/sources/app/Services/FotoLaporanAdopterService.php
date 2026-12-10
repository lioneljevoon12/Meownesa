<?php

namespace App\Services;

use App\Models\FotoLaporanAdopter;
use App\Models\LaporanAdopter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/**
 * Foto lampiran kabar kondisi dari adopter. Setiap foto di-encode ulang menjadi JPEG (sisi terpanjang dibatasi),
 * sehingga metadata EXIF termasuk koordinat GPS rumah adopter terbuang, lalu disimpan di disk privat dengan nama acak
 * buatan server (nama dari pengguna tidak pernah dipakai).
 */
class FotoLaporanAdopterService
{
    public const DISK = 'laporan_adopter';
    public const MAKS_FOTO = 3;
    public const MAKS_KB = 5120;
    public const MAKS_SISI = 1600;

    public function __construct(private readonly PengolahGambar $pengolah)
    {
    }

    /** Aturan validasi satu foto. @return array<int, string> */
    public static function aturanFoto(): array
    {
        return [
            'file',
            'mimetypes:image/jpeg,image/png,image/webp',
            'mimes:jpg,jpeg,png,webp',
            'max:'.self::MAKS_KB,
            'dimensions:min_width=200,min_height=200,max_width=6000,max_height=6000',
        ];
    }

    /**
     * Olah semua foto SEBELUM laporan dibuat: foto yang rusak membatalkan seluruh kiriman (422), bukan membuat
     * laporan tanpa foto.
     *
     * @param  array<int, UploadedFile>  $berkas
     * @return array<int, string> isi JPEG hasil olahan
     */
    public function olah(array $berkas): array
    {
        $hasil = [];
        foreach (array_values($berkas) as $i => $b) {
            try {
                $hasil[] = $this->pengolah->keJpeg($b, self::MAKS_SISI);
            } catch (RuntimeException) {
                throw ValidationException::withMessages(["foto.{$i}" => 'Foto tidak dapat diproses. Gunakan berkas JPG, PNG, atau WebP yang utuh.']);
            }
        }

        return $hasil;
    }

    /**
     * Tulis berkas dan baris basis datanya. $tertulis diisi path yang sudah ditulis agar pemanggil dapat membuangnya
     * bila transaksi gagal.
     *
     * @param  array<int, string>  $isiJpeg
     * @param  array<int, string>  $tertulis
     */
    public function simpan(LaporanAdopter $laporan, array $isiJpeg, array &$tertulis): void
    {
        foreach ($isiJpeg as $i => $isi) {
            $path = $laporan->id_serah_terima.'/'.Str::lower(Str::random(40)).'.jpg';
            Storage::disk(self::DISK)->put($path, $isi);
            $tertulis[] = $path;

            FotoLaporanAdopter::create(['id_laporan' => $laporan->id_laporan, 'url_file' => $path, 'urutan' => $i + 1]);
        }
    }

    /** @param  array<int, string>  $paths */
    public function hapusBerkas(array $paths): void
    {
        foreach ($paths as $path) {
            if (! str_contains($path, '..')) {
                Storage::disk(self::DISK)->delete($path);
            }
        }
    }

    /** Alirkan satu foto ke peramban (sebagai gambar inline, tanpa cache). Berkas yang hilang dari disk dijawab 404. */
    public function respons(FotoLaporanAdopter $foto): StreamedResponse
    {
        abort_unless(Storage::disk(self::DISK)->exists($foto->url_file), 404, 'Foto tidak ditemukan di penyimpanan.');

        return Storage::disk(self::DISK)->response(
            $foto->url_file,
            'foto-kabar-'.$foto->id_foto.'.jpg',
            ['X-Content-Type-Options' => 'nosniff', 'Cache-Control' => 'private, no-store', 'Content-Type' => 'image/jpeg'],
            'inline',
        );
    }
}
