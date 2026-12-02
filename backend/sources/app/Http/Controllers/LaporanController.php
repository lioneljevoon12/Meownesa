<?php

namespace App\Http\Controllers;

use App\Http\Requests\LaporanBulananRequest;
use App\Http\Requests\LaporanTrenRequest;
use App\Models\PemberianMakan;
use App\Services\LaporanService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

/**
 * Laporan bulanan dan tren untuk pengurus serta pihak kampus (dev-backend-19). Hanya membaca, jadi tanpa audit log.
 * Route: role:admin.
 */
class LaporanController extends Controller
{
    public function __construct(private readonly LaporanService $laporan)
    {
    }

    public function bulanan(LaporanBulananRequest $request): JsonResponse
    {
        $bulan = $request->validated('bulan') ?? Carbon::now(PemberianMakan::ZONA_WAKTU)->format('Y-m');

        return response()->json(['success' => true, 'data' => $this->laporan->bulanan($bulan)]);
    }

    public function tren(LaporanTrenRequest $request): JsonResponse
    {
        return response()->json(['success' => true, 'data' => $this->laporan->tren((int) ($request->validated('jumlah_bulan') ?? 12))]);
    }
}
