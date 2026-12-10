<?php

namespace App\Http\Controllers;

use App\Http\Middleware\RecordAuditLog;
use App\Http\Requests\EksporCsvRequest;
use App\Http\Requests\ImporFeedingRequest;
use App\Models\PemberianMakan;
use App\Services\AuditLogger;
use App\Services\EksporCsvService;
use App\Services\ImporFeedingService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Ekspor CSV dan impor feeding (dev-backend-19). Route: role:admin.
 */
class EksporImporController extends Controller
{
    public function __construct(
        private readonly EksporCsvService $ekspor,
        private readonly ImporFeedingService $impor,
    ) {
    }

    /**
     * Unduh CSV. Ekspor itu pembacaan, tetapi memuat data pribadi (kontak pemohon), jadi dicatat ke audit log secara
     * manual (middleware audit hanya mencatat perubahan data).
     */
    public function ekspor(EksporCsvRequest $request, string $jenis): StreamedResponse
    {
        $f = $request->validated();
        $pemisah = ($f['pemisah'] ?? 'titik_koma') === 'koma' ? ',' : ';';
        $nama = $this->ekspor->namaBerkas($jenis, Carbon::now(PemberianMakan::ZONA_WAKTU)->toDateString());

        AuditLogger::record($request->user(), 'EKSPOR', EksporCsvService::TABEL[$jenis]);

        return response()->streamDownload(function () use ($jenis, $f, $pemisah) {
            $out = fopen('php://output', 'w');
            $this->ekspor->tulis($jenis, $f, $out, $pemisah);
            fclose($out);
        }, $nama, ['Content-Type' => 'text/csv; charset=UTF-8', 'Cache-Control' => 'no-store']);
    }

    public function imporFeeding(ImporFeedingRequest $request): JsonResponse
    {
        $simulasi = $request->boolean('simulasi');
        $hasil = $this->impor->proses($request->file('berkas')->getRealPath(), $simulasi, $request->user());

        // Audit hanya bila ada data yang benar-benar tersimpan (simulasi dan impor ulang tanpa data baru tidak mengubah apa pun).
        // request() (bukan $request): FormRequest adalah salinan, atribut yang diset padanya tidak sampai ke middleware.
        if ($simulasi || $hasil['ringkasan']['dibuat'] === 0) {
            request()->attributes->set(RecordAuditLog::LEWATI, true);
        } else {
            request()->attributes->set(RecordAuditLog::AKTIVITAS_KHUSUS, 'IMPOR_FEEDING');
        }

        $r = $hasil['ringkasan'];
        $pesan = $simulasi
            ? "Simulasi selesai: {$r['valid']} baris valid, {$r['sudah_ada']} sudah ada, {$r['ditolak']} ditolak. Tidak ada data yang disimpan."
            : "Impor selesai: {$r['dibuat']} dibuat, {$r['sudah_ada']} sudah ada, {$r['ditolak']} ditolak.";

        return response()->json(['success' => true, 'message' => $pesan, 'data' => ['simulasi' => $simulasi] + $hasil]);
    }
}
