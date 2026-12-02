<?php

namespace App\Services;

use App\Models\Kucing;
use App\Models\PemberianMakan;
use App\Models\PengajuanAdopsi;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Penandaan status kucing yang bukan bagian alur adopsi: Almarhum, Hilang, dan "ditemukan kembali" (dev-backend-18).
 * Banyak kucing di data presensi ternyata sudah tiada; layanan ini membuat penandaannya bertanggal, beralasan, dan
 * tercatat di riwayat status (bukan sekadar mengubah kolom lewat edit data).
 *
 * Transisi yang diizinkan:
 *   Terdata/Tersedia -> Hilang | Almarhum        Hilang -> Almarhum | Terdata (ditemukan kembali)
 *   Almarhum -> Terdata (KOREKSI salah tandai, alasan wajib)      Tersedia -> Terdata (ditarik dari daftar adopsi)
 * Kucing yang sedang diproses/sudah diadopsi hanya berubah lewat alur adopsi, dan kucing yang masih punya pengajuan
 * adopsi berjalan harus diselesaikan dulu agar pelamar tidak menggantung.
 */
class StatusKucingService
{
    public const TARGET = ['Almarhum', 'Hilang', 'Terdata'];

    private const BOLEH = [
        'Almarhum' => ['Terdata', 'Tersedia', 'Hilang'],
        'Hilang'   => ['Terdata', 'Tersedia'],
        'Terdata'  => ['Hilang', 'Almarhum', 'Tersedia'],
    ];

    /** @throws ValidationException */
    public function tandai(int $idKucing, string $status, ?string $tanggal, ?string $alasan): Kucing
    {
        $tanggal ??= Carbon::now(PemberianMakan::ZONA_WAKTU)->toDateString();
        $alasan = $alasan !== null && trim($alasan) !== '' ? trim($alasan) : null;

        return DB::transaction(function () use ($idKucing, $status, $tanggal, $alasan) {
            $k = Kucing::whereKey($idKucing)->lockForUpdate()->firstOrFail();
            $dari = $k->status_kucing;

            if ($dari === $status) {
                $this->tolak("Kucing sudah berstatus {$status}.");
            }
            if (in_array($dari, ['Proses Screening', 'Diadopsi'], true)) {
                $this->tolak("Kucing berstatus {$dari}; statusnya hanya berubah lewat alur adopsi, bukan dari sini.");
            }
            if (! in_array($dari, self::BOLEH[$status] ?? [], true)) {
                $this->tolak("Status tidak dapat diubah dari {$dari} ke {$status}.");
            }
            if ($dari === 'Almarhum' && $alasan === null) {
                $this->tolak('Alasan wajib diisi untuk mengoreksi kucing yang sebelumnya ditandai Almarhum.', 'alasan');
            }
            if ($dari === 'Tersedia' && $k->pengajuanAdopsi()->whereIn('status_pengajuan', ['MENUNGGU', ...PengajuanAdopsi::STATUS_MEMEGANG_KUCING])->exists()) {
                $this->tolak('Masih ada pengajuan adopsi yang berjalan untuk kucing ini. Tolak atau selesaikan pengajuannya terlebih dahulu.');
            }

            $k->konteksStatus = ['tanggal' => $tanggal, 'alasan' => $alasan];
            $k->update(['status_kucing' => $status]);

            return $k->refresh();
        });
    }

    /**
     * Tandai banyak kucing sekaligus (untuk membersihkan data presensi lama). Tiap kucing diproses mandiri:
     * yang tidak memenuhi syarat dilewati beserta alasannya, tidak menggagalkan yang lain.
     *
     * @param  array<int, int>  $ids
     * @return array{ringkasan: array<string, int>, hasil: array<int, array<string, mixed>>}
     */
    public function tandaiMassal(array $ids, string $status, ?string $tanggal, ?string $alasan): array
    {
        $hasil = [];
        $ringkasan = ['diubah' => 0, 'dilewati' => 0];

        foreach ($ids as $id) {
            try {
                $k = $this->tandai((int) $id, $status, $tanggal, $alasan);
                $hasil[] = ['id_kucing' => $k->id_kucing, 'kode_kucing' => $k->kode_kucing, 'status' => 'diubah'];
                $ringkasan['diubah']++;
            } catch (ValidationException $e) {
                $kucing = Kucing::find($id);
                $hasil[] = ['id_kucing' => (int) $id, 'kode_kucing' => $kucing?->kode_kucing, 'status' => 'dilewati', 'alasan' => collect($e->errors())->flatten()->first()];
                $ringkasan['dilewati']++;
            }
        }

        return ['ringkasan' => $ringkasan, 'hasil' => $hasil];
    }

    private function tolak(string $pesan, string $field = 'status'): never
    {
        throw ValidationException::withMessages([$field => $pesan]);
    }
}
