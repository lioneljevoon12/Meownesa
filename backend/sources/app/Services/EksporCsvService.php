<?php

namespace App\Services;

use App\Models\Kucing;
use App\Models\PemberianMakan;
use App\Models\PengajuanAdopsi;
use App\Models\RiwayatKesehatan;
use Illuminate\Database\Eloquent\Builder;

/**
 * Ekspor data ke CSV (dev-backend-19) untuk dibuka di Excel/Google Sheets, mis. laporan ke pihak kampus.
 *
 * - Ditulis bertahap (per 500 baris) langsung ke keluaran, jadi data besar tidak memenuhi memori.
 * - UTF-8 dengan BOM agar Excel membaca huruf dengan benar; pemisah bawaan titik koma (Excel berbahasa Indonesia).
 * - Perlindungan CSV injection: sel teks yang diawali = + - @ tab atau CR diberi awalan apostrof sehingga tidak
 *   dieksekusi sebagai rumus saat dibuka di Excel (nama pemohon atau catatan berisi "=cmd|..." tidak berbahaya).
 * - Data pribadi dibatasi sesuai keperluan: ekspor pengajuan memuat kontak tetapi TIDAK alamat maupun dokumen.
 */
class EksporCsvService
{
    public const JENIS = ['kucing', 'feeding', 'kesehatan', 'adopsi'];

    /** Tabel sumber tiap jenis (dipakai untuk audit log). */
    public const TABEL = ['kucing' => 'kucing', 'feeding' => 'pemberian_makan', 'kesehatan' => 'riwayat_kesehatan', 'adopsi' => 'pengajuan_adopsi'];

    private const CHUNK = 500;

    /**
     * @param  resource  $out
     * @param  array{dari?: string|null, sampai?: string|null}  $f
     */
    public function tulis(string $jenis, array $f, $out, string $pemisah): void
    {
        fwrite($out, "\xEF\xBB\xBF");   // BOM UTF-8

        match ($jenis) {
            'kucing'    => $this->kucing($out, $pemisah),
            'feeding'   => $this->feeding($out, $pemisah, $f),
            'kesehatan' => $this->kesehatan($out, $pemisah, $f),
            'adopsi'    => $this->adopsi($out, $pemisah, $f),
        };
    }

    /** Nama berkas unduhan. */
    public function namaBerkas(string $jenis, string $tanggal): string
    {
        return "meownesa-{$jenis}-".str_replace('-', '', $tanggal).'.csv';
    }

    private function kucing($out, string $p): void
    {
        $this->baris($out, $p, ['kode_kucing', 'nama_kucing', 'jenis_kelamin', 'kelompok_usia', 'warna_bulu', 'perkiraan_tanggal_lahir', 'status_steril', 'status_kucing', 'lokasi', 'kampus', 'deskripsi']);

        Kucing::with('lokasi.kampus')->orderBy('id_kucing')->chunkById(self::CHUNK, function ($kumpulan) use ($out, $p) {
            foreach ($kumpulan as $k) {
                $this->baris($out, $p, [
                    $k->kode_kucing, $k->nama_kucing, $k->jenis_kelamin, $k->kelompok_usia, $k->warna_bulu, $k->perkiraan_tanggal_lahir?->format('Y-m-d'),
                    $k->status_steril, $k->status_kucing, $k->lokasi?->nama_lokasi, $k->lokasi?->kampus?->nama_kampus, $k->deskripsi,
                ]);
            }
        }, 'id_kucing');
    }

    /** @param  array<string, mixed>  $f */
    private function feeding($out, string $p, array $f): void
    {
        $this->baris($out, $p, ['tanggal', 'lokasi', 'kampus', 'kode_kucing', 'nama_kucing', 'status_pemberian', 'petugas', 'catatan']);

        $this->rentang(PemberianMakan::with(['lokasi.kampus', 'kucing:id_kucing,kode_kucing,nama_kucing', 'pencatat:id_user,nama']), 'tanggal', $f)
            ->orderBy('id_pemberian')->chunkById(self::CHUNK, function ($kumpulan) use ($out, $p) {
                foreach ($kumpulan as $r) {
                    $this->baris($out, $p, [
                        $r->tanggal->format('Y-m-d'), $r->lokasi?->nama_lokasi, $r->lokasi?->kampus?->nama_kampus, $r->kucing?->kode_kucing, $r->kucing?->nama_kucing,
                        $r->status_pemberian, $r->pencatat?->nama, $r->catatan,
                    ]);
                }
            }, 'id_pemberian');
    }

    /** @param  array<string, mixed>  $f */
    private function kesehatan($out, string $p, array $f): void
    {
        $this->baris($out, $p, ['tanggal', 'kode_kucing', 'nama_kucing', 'jenis_tindakan', 'jatuh_tempo_berikutnya', 'catatan']);

        $this->rentang(RiwayatKesehatan::with('kucing:id_kucing,kode_kucing,nama_kucing'), 'tanggal', $f)
            ->orderBy('id_kesehatan')->chunkById(self::CHUNK, function ($kumpulan) use ($out, $p) {
                foreach ($kumpulan as $r) {
                    $this->baris($out, $p, [$r->tanggal->format('Y-m-d'), $r->kucing?->kode_kucing, $r->kucing?->nama_kucing, $r->jenis_tindakan, $r->jatuh_tempo_berikutnya?->format('Y-m-d'), $r->catatan]);
                }
            }, 'id_kesehatan');
    }

    /** @param  array<string, mixed>  $f */
    private function adopsi($out, string $p, array $f): void
    {
        $this->baris($out, $p, ['nomor_pengajuan', 'tanggal_pengajuan', 'status', 'kode_kucing', 'nama_kucing', 'nama_pemohon', 'nomor_whatsapp', 'email']);

        $this->rentang(PengajuanAdopsi::with('kucing:id_kucing,kode_kucing,nama_kucing'), 'tanggal_pengajuan', $f)
            ->orderBy('id_pengajuan')->chunkById(self::CHUNK, function ($kumpulan) use ($out, $p) {
                foreach ($kumpulan as $r) {
                    $this->baris($out, $p, [
                        $r->nomor_pengajuan, $r->tanggal_pengajuan->format('Y-m-d'), $r->status_pengajuan, $r->kucing?->kode_kucing, $r->kucing?->nama_kucing,
                        $r->nama_pemohon, $r->nomor_whatsapp, $r->email,
                    ]);
                }
            }, 'id_pengajuan');
    }

    /** @param  array<string, mixed>  $f */
    private function rentang(Builder $q, string $kolom, array $f): Builder
    {
        return $q
            ->when($f['dari'] ?? null, fn (Builder $b, $v) => $b->whereDate($kolom, '>=', $v))
            ->when($f['sampai'] ?? null, fn (Builder $b, $v) => $b->whereDate($kolom, '<=', $v));
    }

    /**
     * @param  resource  $out
     * @param  array<int, mixed>  $sel
     */
    private function baris($out, string $pemisah, array $sel): void
    {
        fputcsv($out, array_map(fn ($v) => $this->aman($v), $sel), $pemisah, '"', '');
    }

    /** Cegah CSV injection: sel teks yang diawali karakter rumus diberi awalan apostrof. */
    public function aman(mixed $nilai): mixed
    {
        if (! is_string($nilai) || $nilai === '') {
            return $nilai;
        }

        return preg_match('/^[=+\-@\t\r]/', $nilai) === 1 ? "'".$nilai : $nilai;
    }
}
