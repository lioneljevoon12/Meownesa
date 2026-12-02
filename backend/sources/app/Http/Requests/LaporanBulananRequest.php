<?php

namespace App\Http\Requests;

use App\Models\PemberianMakan;
use Carbon\Carbon;
use Illuminate\Foundation\Http\FormRequest;

/** Query laporan bulanan: `bulan` (YYYY-MM), bawaan bulan berjalan menurut WIB; tidak boleh di masa depan. */
class LaporanBulananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'bulan' => ['nullable', 'date_format:Y-m', 'after_or_equal:2020-01', 'before_or_equal:'.Carbon::now(PemberianMakan::ZONA_WAKTU)->format('Y-m')],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'bulan.date_format'       => 'Bulan harus berformat YYYY-MM.',
            'bulan.after_or_equal'    => 'Bulan paling awal 2020-01.',
            'bulan.before_or_equal'   => 'Bulan tidak boleh di masa depan.',
        ];
    }
}
