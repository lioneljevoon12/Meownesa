<?php

namespace App\Http\Requests;

use App\Models\Kucing;
use App\Models\PemberianMakan;
use Carbon\Carbon;
use App\Services\StatusKucingService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Menandai status kucing: satu kucing (route {id}) atau banyak (`ids`, maks. 100).
 * `tanggal` = kapan kejadiannya (bukan saat dicatat); bawaan hari ini (WIB).
 */
class TandaiStatusKucingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('alasan'))) {
            $this->merge(['alasan' => trim($this->input('alasan'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $massal = $this->is('*/tandai-massal');

        return [
            'ids'      => $massal ? ['required', 'array', 'min:1', 'max:100'] : ['prohibited'],
            'ids.*'    => ['integer', 'distinct', Rule::exists('kucing', 'id_kucing')],
            // Penandaan massal hanya untuk status "tiada": mengoreksi/menemukan kembali dilakukan satu per satu dengan alasan.
            'status'   => ['required', Rule::in($massal ? ['Almarhum', 'Hilang'] : StatusKucingService::TARGET)],
            'tanggal'  => ['nullable', 'date_format:Y-m-d', 'before_or_equal:'.Carbon::now(PemberianMakan::ZONA_WAKTU)->toDateString(), 'after_or_equal:2015-01-01'],
            'alasan'   => ['nullable', 'string', 'max:500'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'required'              => ':Attribute wajib diisi.',
            'array'                 => ':Attribute harus berupa daftar.',
            'min'                   => ':Attribute minimal :min.',
            'max'                   => ':Attribute maksimal :max.',
            'string'                => ':Attribute harus berupa teks.',
            'ids.*.integer'         => 'Setiap id kucing harus berupa angka.',
            'ids.*.distinct'        => 'Id kucing tidak boleh ganda.',
            'ids.*.exists'          => 'Ada kucing yang tidak ditemukan.',
            'ids.prohibited'        => 'Gunakan endpoint penandaan massal untuk banyak kucing.',
            'status.in'             => 'Status harus salah satu dari: '.implode(', ', Kucing::STATUS_MANUAL).' (massal: Almarhum, Hilang).',
            'tanggal.date_format'   => 'Tanggal harus berformat YYYY-MM-DD.',
            'tanggal.before_or_equal' => 'Tanggal kejadian tidak boleh di masa depan.',
            'tanggal.after_or_equal'  => 'Tanggal kejadian tidak masuk akal (sebelum tahun 2015).',
        ];
    }
}
