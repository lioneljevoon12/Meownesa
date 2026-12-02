<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Query tren: `jumlah_bulan` 2 s/d 24 (bawaan 12), dihitung mundur dari bulan berjalan. */
class LaporanTrenRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'jumlah_bulan' => ['nullable', 'integer', 'between:2,24'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'jumlah_bulan.integer' => 'Jumlah bulan harus berupa angka.',
            'jumlah_bulan.between' => 'Jumlah bulan harus antara 2 dan 24.',
        ];
    }
}
