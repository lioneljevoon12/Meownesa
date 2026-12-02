<?php

namespace App\Services;

use App\Models\Kucing;
use App\Models\PemberianMakan;
use App\Models\RiwayatKesehatan;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Pengingat tindakan kesehatan berulang (vaksin, obat cacing/kutu, vitamin) yang jatuh tempo (dev-backend-18).
 *
 * Hanya tindakan TERBARU per (kucing, jenis) yang dihitung: bila kucing sudah divaksin lagi, jatuh tempo vaksin
 * sebelumnya tidak lagi relevan. Hanya kucing yang masih di kampus (yang memang dirawat Jaga Satwa).
 */
class KesehatanJatuhTempoService
{
    /**
     * @param  int  $dalamHari  sertakan yang jatuh tempo dalam sekian hari ke depan (0 = hanya yang sudah lewat/hari ini)
     * @return Collection<int, array<string, mixed>> urut: paling terlambat dulu, lalu yang paling segera
     */
    public function daftar(int $dalamHari = 14, ?Carbon $sekarang = null): Collection
    {
        $hariIni = ($sekarang ?? Carbon::now())->copy()->setTimezone(PemberianMakan::ZONA_WAKTU)->startOfDay();
        $batas = $hariIni->copy()->addDays($dalamHari);

        $riwayat = RiwayatKesehatan::query()
            ->with('kucing.lokasi')
            ->whereIn('jenis_tindakan', RiwayatKesehatan::JENIS_BERULANG)
            ->whereHas('kucing', fn ($q) => $q->whereIn('status_kucing', Kucing::STATUS_DI_KAMPUS))
            ->orderByDesc('tanggal')->orderByDesc('id_kesehatan')
            ->get();

        return $riwayat
            ->unique(fn (RiwayatKesehatan $r) => $r->id_kucing.'|'.$r->jenis_tindakan)    // yang terbaru per kucing+jenis (urutan di atas)
            // Bandingkan sebagai tanggal (teks Y-m-d): cast date berupa tengah malam zona aplikasi (UTC), bukan WIB.
            ->filter(fn (RiwayatKesehatan $r) => $r->jatuh_tempo_berikutnya !== null && $r->jatuh_tempo_berikutnya->format('Y-m-d') <= $batas->toDateString())
            ->map(function (RiwayatKesehatan $r) use ($hariIni) {
                $tempo = Carbon::createFromFormat('Y-m-d', $r->jatuh_tempo_berikutnya->format('Y-m-d'), PemberianMakan::ZONA_WAKTU)->startOfDay();
                $selisih = (int) $hariIni->diffInDays($tempo, false);   // negatif = sudah lewat

                return [
                    'id_kesehatan'   => $r->id_kesehatan,
                    'kucing'         => [
                        'id_kucing'   => $r->kucing->id_kucing,
                        'kode_kucing' => $r->kucing->kode_kucing,
                        'nama_kucing' => $r->kucing->nama_kucing,
                        'lokasi'      => $r->kucing->lokasi?->nama_lokasi,
                    ],
                    'jenis_tindakan' => $r->jenis_tindakan,
                    'tanggal_tindakan' => $r->tanggal->format('Y-m-d'),
                    'jatuh_tempo'    => $tempo->toDateString(),
                    'status'         => $selisih < 0 ? 'terlambat' : ($selisih === 0 ? 'hari_ini' : 'segera'),
                    'terlambat_hari' => max(0, -$selisih),
                    'sisa_hari'      => max(0, $selisih),
                ];
            })
            ->sortBy([['jatuh_tempo', 'asc'], ['id_kesehatan', 'asc']])
            ->values();
    }

    /** Jumlah yang sudah lewat jatuh tempo (untuk peringatan dashboard). */
    public function jumlahTerlambat(?Carbon $sekarang = null): int
    {
        return $this->daftar(0, $sekarang)->where('status', 'terlambat')->count();
    }
}
