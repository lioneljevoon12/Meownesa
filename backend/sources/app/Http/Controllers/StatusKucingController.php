<?php

namespace App\Http\Controllers;

use App\Http\Middleware\RecordAuditLog;
use App\Http\Requests\TandaiStatusKucingRequest;
use App\Http\Resources\KucingAdminResource;
use App\Models\Kucing;
use App\Models\RiwayatStatusKucing;
use App\Services\StatusKucingService;
use Illuminate\Http\JsonResponse;

/**
 * Penandaan status kucing (Almarhum / Hilang / ditemukan kembali) dan riwayat statusnya (dev-backend-18).
 * Route: role:admin + audit:kucing. Banyak kucing di data presensi lama sebenarnya sudah tiada, jadi ada jalur massal.
 */
class StatusKucingController extends Controller
{
    public function __construct(private readonly StatusKucingService $status)
    {
    }

    public function tandai(TandaiStatusKucingRequest $request, int $id): JsonResponse
    {
        $k = $this->status->tandai($id, $request->validated('status'), $request->validated('tanggal'), $request->validated('alasan'));

        return response()->json([
            'success' => true,
            'message' => "Status {$k->kode_kucing} ditandai {$k->status_kucing}.",
            'data'    => (new KucingAdminResource($k->load(['lokasi.kampus', 'fotoUtama'])))->resolve(),
        ]);
    }

    public function massal(TandaiStatusKucingRequest $request): JsonResponse
    {
        $hasil = $this->status->tandaiMassal($request->validated('ids'), $request->validated('status'), $request->validated('tanggal'), $request->validated('alasan'));

        if ($hasil['ringkasan']['diubah'] === 0) {
            request()->attributes->set(RecordAuditLog::LEWATI, true);   // tidak ada yang berubah: jangan dicatat sebagai aksi
        }

        return response()->json([
            'success' => true,
            'message' => "{$hasil['ringkasan']['diubah']} kucing diubah, {$hasil['ringkasan']['dilewati']} dilewati.",
            'data'    => $hasil,
        ]);
    }

    /** Jejak perubahan status, terbaru di atas. `oleh` = akun yang memicu perubahan (admin), null bila dipicu sistem atau pelamar (mis. pengajuan ditarik). */
    public function riwayat(int $id): JsonResponse
    {
        Kucing::findOrFail($id);

        $riwayat = RiwayatStatusKucing::with('pelaku:id_user,nama')->where('id_kucing', $id)
            ->orderByDesc('tanggal')->orderByDesc('id_riwayat_status')->get()
            ->map(fn (RiwayatStatusKucing $r) => [
                'id_riwayat_status' => $r->id_riwayat_status,
                'status_lama'       => $r->status_lama,
                'status_baru'       => $r->status_baru,
                'tanggal'           => $r->tanggal->format('Y-m-d'),
                'alasan'            => $r->alasan,
                'oleh'              => $r->pelaku ? ['id_user' => $r->pelaku->id_user, 'nama' => $r->pelaku->nama] : null,
            ]);

        return response()->json(['success' => true, 'data' => $riwayat]);
    }
}
