<?php

namespace App\Services;

use App\Models\Kucing;
use App\Models\LaporanAdopter;
use App\Models\PascaAdopsi;
use App\Models\PemberianMakan;
use App\Models\PengajuanAdopsi;
use App\Models\RiwayatKesehatan;
use App\Models\RiwayatStatusKucing;
use App\Models\SerahTerima;
use Carbon\Carbon;
use Illuminate\Support\Collection;

/**
 * Laporan bulanan dan tren untuk pengurus Jaga Satwa serta pihak kampus (dev-backend-19).
 *
 * Semua batas bulan menurut WIB. Kolom bertanggal (`tanggal`) dibandingkan sebagai teks Y-m-d; kolom waktu
 * (`created_at`, disimpan UTC) dikonversi ke WIB sebelum dikelompokkan, supaya data di sekitar pergantian bulan
 * masuk ke bulan yang benar. Angka dihitung langsung dari tabel sumber (tanpa cache).
 */
class LaporanService
{
    /** @return array<string, mixed> */
    public function bulanan(string $bulan): array
    {
        [$dari, $sampai] = $this->batas($bulan);
        $d = $dari->toDateString();
        $s = $sampai->toDateString();

        $feeding = PemberianMakan::whereBetween('tanggal', [$d, $s])
            ->selectRaw('id_lokasi, status_pemberian, COUNT(*) as jumlah')->groupBy('id_lokasi', 'status_pemberian')->toBase()->get();
        $hitung = fn ($k) => ['tuntas' => (int) $k->where('status_pemberian', 'Tuntas')->sum('jumlah'), 'belum' => (int) $k->where('status_pemberian', 'Belum')->sum('jumlah')];
        $persen = fn (array $h) => ($h['tuntas'] + $h['belum']) > 0 ? round($h['tuntas'] / ($h['tuntas'] + $h['belum']) * 100, 1) : null;
        $total = $hitung($feeding);
        $namaLokasi = \App\Models\Lokasi::with('kampus')->whereIn('id_lokasi', $feeding->pluck('id_lokasi')->unique())->get()->keyBy('id_lokasi');

        $selesai = SerahTerima::with('pengajuanAdopsi:id_pengajuan,tanggal_pengajuan')->whereBetween('tanggal_serah_terima', [$d, $s])->get();
        $lamaProses = $selesai->map(fn (SerahTerima $st) => Carbon::parse($st->pengajuanAdopsi->tanggal_pengajuan->format('Y-m-d'))->diffInDays(Carbon::parse($st->tanggal_serah_terima->format('Y-m-d'))))->filter(fn ($n) => $n >= 0);

        $statusKucing = RiwayatStatusKucing::whereBetween('tanggal', [$d, $s])->selectRaw('status_lama, status_baru, COUNT(*) as jumlah')->groupBy('status_lama', 'status_baru')->toBase()->get();
        // whereDate: kolom bercast 'date' polos tersimpan 'Y-m-d 00:00:00' di SQLite, jadi hari terakhir bulan harus ikut.
        $kesehatan = RiwayatKesehatan::whereDate('tanggal', '>=', $d)->whereDate('tanggal', '<=', $s)->selectRaw('jenis_tindakan, COUNT(*) as jumlah')->groupBy('jenis_tindakan')->pluck('jumlah', 'jenis_tindakan');
        $steril = $this->sterilisasiSaatIni();
        $pengajuan = PengajuanAdopsi::whereDate('tanggal_pengajuan', '>=', $d)->whereDate('tanggal_pengajuan', '<=', $s)->selectRaw('status_pengajuan, COUNT(*) as jumlah')->groupBy('status_pengajuan')->pluck('jumlah', 'status_pengajuan');

        return [
            'bulan'  => $dari->format('Y-m'),
            'dari'   => $d,
            'sampai' => $s,
            'kucing' => [
                'baru_terdata'      => Kucing::whereBetween('created_at', [$dari->copy()->utc(), $sampai->copy()->utc()])->count(),
                'ditandai_almarhum' => (int) $statusKucing->where('status_baru', 'Almarhum')->sum('jumlah'),
                'ditandai_hilang'   => (int) $statusKucing->where('status_baru', 'Hilang')->sum('jumlah'),
                'ditemukan_kembali' => (int) $statusKucing->where('status_lama', 'Hilang')->where('status_baru', 'Terdata')->sum('jumlah'),
                'di_kampus_saat_ini' => $steril['total'],
            ],
            'sterilisasi' => ['tindakan_bulan_ini' => (int) ($kesehatan['Sterilisasi'] ?? 0), 'persentase_saat_ini' => $steril['persentase']],
            'kesehatan'   => array_merge(array_fill_keys(RiwayatKesehatan::JENIS, 0), $kesehatan->map(fn ($n) => (int) $n)->all()),
            'adopsi'      => [
                'pengajuan_masuk'      => (int) $pengajuan->sum(),
                'pengajuan_per_status' => array_merge(array_fill_keys(PengajuanAdopsi::STATUS, 0), $pengajuan->map(fn ($n) => (int) $n)->all()),
                'adopsi_selesai'       => $selesai->count(),
                'rata_rata_hari_proses' => $lamaProses->isEmpty() ? null : round($lamaProses->avg(), 1),
            ],
            'pemantauan'  => [
                'laporan_adopter_masuk' => LaporanAdopter::whereBetween('tanggal_laporan', [$d, $s])->count(),
                'pembaruan_dicatat'     => PascaAdopsi::whereBetween('tanggal_update', [$d, $s])->count(),
            ],
            'feeding'     => $total + [
                'persen_tuntas' => $persen($total),
                'hari_tercatat' => PemberianMakan::whereBetween('tanggal', [$d, $s])->whereIn('status_pemberian', ['Tuntas', 'Belum'])->distinct()->count('tanggal'),
                'per_lokasi'    => $feeding->groupBy('id_lokasi')->map(function ($grup, $id) use ($hitung, $persen, $namaLokasi) {
                    $h = $hitung($grup);

                    return ['id_lokasi' => (int) $id, 'nama_lokasi' => $namaLokasi[$id]->nama_lokasi ?? null, 'nama_kampus' => $namaLokasi[$id]->kampus->nama_kampus ?? null]
                        + $h + ['persen_tuntas' => $persen($h)];
                })->sortBy('nama_lokasi')->values()->all(),
            ],
        ];
    }

    /**
     * Deret bulanan (terlama dulu) untuk grafik tren. Bulan berjalan ikut dihitung (angkanya belum final).
     *
     * @return array<int, array<string, mixed>>
     */
    public function tren(int $jumlahBulan, ?Carbon $sekarang = null): array
    {
        $akhir = ($sekarang ?? Carbon::now())->copy()->setTimezone(PemberianMakan::ZONA_WAKTU)->startOfMonth();
        $awal = $akhir->copy()->subMonths($jumlahBulan - 1);
        $d = $awal->toDateString();
        $s = $akhir->copy()->endOfMonth()->toDateString();

        $bulan = fn (string $tanggal) => substr($tanggal, 0, 7);
        $bulanDariWaktu = fn ($waktu) => Carbon::parse($waktu)->setTimezone(PemberianMakan::ZONA_WAKTU)->format('Y-m');

        $kucingBaru = Kucing::whereBetween('created_at', [$awal->copy()->utc(), $akhir->copy()->endOfMonth()->utc()])->pluck('created_at')->countBy($bulanDariWaktu);
        $pengajuan = PengajuanAdopsi::whereDate('tanggal_pengajuan', '>=', $d)->whereDate('tanggal_pengajuan', '<=', $s)->pluck('tanggal_pengajuan')->countBy(fn ($t) => $t->format('Y-m'));
        $selesai = SerahTerima::whereBetween('tanggal_serah_terima', [$d, $s])->pluck('tanggal_serah_terima')->countBy(fn ($t) => $t->format('Y-m'));
        $steril = RiwayatKesehatan::where('jenis_tindakan', RiwayatKesehatan::JENIS_STERILISASI)->whereDate('tanggal', '>=', $d)->whereDate('tanggal', '<=', $s)->pluck('tanggal')->countBy(fn ($t) => $t->format('Y-m'));
        $tiada = RiwayatStatusKucing::whereIn('status_baru', ['Almarhum', 'Hilang'])->whereBetween('tanggal', [$d, $s])->pluck('tanggal')->countBy(fn ($t) => $t->format('Y-m'));
        $feeding = PemberianMakan::whereBetween('tanggal', [$d, $s])->whereIn('status_pemberian', ['Tuntas', 'Belum'])
            ->selectRaw('tanggal, status_pemberian, COUNT(*) as jumlah')->groupBy('tanggal', 'status_pemberian')->toBase()->get()
            ->groupBy(fn ($b) => $bulan((string) $b->tanggal));

        $deret = [];
        for ($b = $awal->copy(); $b->lte($akhir); $b->addMonth()) {
            $k = $b->format('Y-m');
            $f = $feeding->get($k, new Collection);
            $tuntas = (int) $f->where('status_pemberian', 'Tuntas')->sum('jumlah');
            $belum = (int) $f->where('status_pemberian', 'Belum')->sum('jumlah');

            $deret[] = [
                'bulan'               => $k,
                'kucing_baru'         => (int) ($kucingBaru[$k] ?? 0),
                'pengajuan_masuk'     => (int) ($pengajuan[$k] ?? 0),
                'adopsi_selesai'      => (int) ($selesai[$k] ?? 0),
                'tindakan_sterilisasi' => (int) ($steril[$k] ?? 0),
                'kucing_tiada_hilang' => (int) ($tiada[$k] ?? 0),
                'feeding_tuntas'      => $tuntas,
                'feeding_belum'       => $belum,
                'persen_tuntas'       => ($tuntas + $belum) > 0 ? round($tuntas / ($tuntas + $belum) * 100, 1) : null,
            ];
        }

        return $deret;
    }

    /**
     * Kucing di kampus yang sudah steril (Tidak Diketahui dihitung belum terkonfirmasi, sama dengan dashboard).
     *
     * @return array{total: int, persentase: float}
     */
    private function sterilisasiSaatIni(): array
    {
        $per = Kucing::whereIn('status_kucing', Kucing::STATUS_DI_KAMPUS)->selectRaw('status_steril, COUNT(*) as jumlah')->groupBy('status_steril')->pluck('jumlah', 'status_steril');
        $total = (int) $per->sum();

        return ['total' => $total, 'persentase' => $total > 0 ? round(((int) ($per['Sudah'] ?? 0)) / $total * 100, 1) : 0.0];
    }

    /** @return array{0: Carbon, 1: Carbon} awal dan akhir bulan (WIB) */
    private function batas(string $bulan): array
    {
        $dari = Carbon::createFromFormat('Y-m', $bulan, PemberianMakan::ZONA_WAKTU)->startOfMonth();

        return [$dari, $dari->copy()->endOfMonth()];
    }
}
