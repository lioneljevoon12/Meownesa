<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Susun ulang galeri artikel: daftar id foto sesuai urutan baru (harus memuat semua foto artikel itu). */
class UrutkanFotoArtikelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'urutan'   => ['required', 'array', 'min:1', 'max:'.\App\Models\Artikel::MAKS_FOTO_GALERI],
            'urutan.*' => ['integer', 'distinct'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'urutan.required'  => 'Urutan foto wajib dikirim.',
            'urutan.array'     => 'Urutan foto harus berupa daftar id.',
            'urutan.min'       => 'Urutan foto tidak boleh kosong.',
            'urutan.max'       => 'Urutan foto melebihi batas galeri.',
            'urutan.*.integer' => 'Setiap id foto harus berupa angka.',
            'urutan.*.distinct' => 'Id foto tidak boleh dobel.',
        ];
    }
}
