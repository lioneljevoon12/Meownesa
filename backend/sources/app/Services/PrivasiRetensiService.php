<?php

namespace App\Services;

use App\Models\CatatanPengajuan;
use App\Models\LampiranPengajuan;
use App\Models\Notifikasi;
use App\Models\PengajuanAdopsi;
use App\Models\ScreeningAdopsi;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Retensi data pribadi pelamar (dev-backend-20): pengajuan yang berakhir tanpa adopsi (DITOLAK / DIBATALKAN)
 * dibersihkan `retensi_hari` hari setelah berakhir.
 *
 * Yang DIHAPUS: nama, WhatsApp, email, alamat, berkas lampiran (di disk dan di basis data), hasil screening,
 * catatan internal, dan riwayat notifikasi pengajuan itu (isinya memuat nama/kontak pelamar).
 * Yang DIPERTAHANKAN: kerangka baris (nomor, kode tracking, kucing, status, tanggal) supaya laporan, statistik, dan
 * halaman pelacakan ("data Anda sudah dihapus") tetap benar, serta audit log (hanya memuat id, bukan data pribadi).
 *
 * Pengajuan yang sudah punya serah terima tidak pernah disentuh. Aman dijalankan berulang: baris yang sudah
 * dianonimkan tidak diproses lagi.
 */
class PrivasiRetensiService
{
    public const PENGGANTI = 'Data dihapus';

    /** Jumlah pengajuan yang sudah lewat batas dan menunggu dibersihkan. */
    public function jumlahJatuhTempo(?Carbon $sekarang = null): int
    {
        return $this->kandidat($sekarang)->count();
    }

    /**
     * @return int jumlah pengajuan yang dibersihkan
     */
    public function bersihkan(?Carbon $sekarang = null): int
    {
        $jumlah = 0;

        foreach ($this->kandidat($sekarang)->pluck('id_pengajuan') as $id) {
            try {
                $jumlah += $this->anonimkan($id, $sekarang) ? 1 : 0;
            } catch (Throwable $e) {
                // Satu kegagalan tidak boleh menghentikan sisanya; baris itu dicoba lagi pada jalannya berikutnya.
                Log::error('Retensi privasi gagal untuk pengajuan '.$id.': '.$e->getMessage());
            }
        }

        return $jumlah;
    }

    /** @return \Illuminate\Database\Eloquent\Builder<PengajuanAdopsi> */
    private function kandidat(?Carbon $sekarang)
    {
        $batas = ($sekarang ?? Carbon::now())->copy()->subDays(config('privasi.retensi_hari'));

        return PengajuanAdopsi::query()
            ->whereIn('status_pengajuan', config('privasi.status'))
            ->whereNull('dianonimkan_pada')
            ->whereNotNull('diputuskan_pada')
            ->where('diputuskan_pada', '<=', $batas)
            ->whereDoesntHave('serahTerima')
            ->orderBy('id_pengajuan');
    }

    private function anonimkan(int $id, ?Carbon $sekarang): bool
    {
        $berkas = [];

        $dibersihkan = DB::transaction(function () use ($id, $sekarang, &$berkas) {
            $p = PengajuanAdopsi::whereKey($id)->lockForUpdate()->first();

            // Diperiksa ulang setelah dikunci: statusnya mungkin berubah sejak daftar kandidat dibuat.
            if (! $p || $p->dianonimkan_pada !== null || ! in_array($p->status_pengajuan, config('privasi.status'), true) || $p->serahTerima()->exists()) {
                return false;
            }

            $berkas = LampiranPengajuan::where('id_pengajuan', $id)->pluck('url_file')->all();

            LampiranPengajuan::where('id_pengajuan', $id)->delete();
            ScreeningAdopsi::where('id_pengajuan', $id)->delete();
            CatatanPengajuan::where('id_pengajuan', $id)->delete();
            Notifikasi::where('id_pengajuan', $id)->delete();

            $p->forceFill([
                'nama_pemohon'     => self::PENGGANTI,
                'nomor_whatsapp'   => '-',
                'email'            => '-',
                'alamat'           => '-',
                'dianonimkan_pada' => $sekarang ?? now(),
            ])->save();

            AuditLogger::record(null, 'ANONIMISASI_PENGAJUAN', 'pengajuan_adopsi', $id);

            return true;
        });

        // Berkas dihapus SETELAH basis data berhasil diubah (bila transaksi gagal, berkas tidak hilang tanpa jejak).
        foreach ($berkas as $path) {
            if (! str_contains($path, '..')) {
                Storage::disk(LampiranService::DISK)->delete($path);
            }
        }

        return $dibersihkan;
    }
}
