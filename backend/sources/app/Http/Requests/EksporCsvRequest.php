<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Query ekspor CSV: rentang tanggal opsional (tidak berlaku untuk jenis `kucing`) dan pemisah kolom. */
class EksporCsvRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'dari'    => ['nullable', 'date_format:Y-m-d'],
            'sampai'  => ['nullable', 'date_format:Y-m-d', 'after_or_equal:dari'],
            'pemisah' => ['nullable', Rule::in(['titik_koma', 'koma'])],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'date_format'          => ':Attribute harus berformat YYYY-MM-DD.',
            'sampai.after_or_equal' => 'Tanggal sampai tidak boleh sebelum tanggal dari.',
            'pemisah.in'           => 'Pemisah harus titik_koma atau koma.',
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['dari' => 'tanggal dari', 'sampai' => 'tanggal sampai'];
    }
}
