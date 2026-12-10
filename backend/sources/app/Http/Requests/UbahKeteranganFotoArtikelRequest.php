<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Ubah keterangan satu foto galeri artikel (kosong = hapus keterangan). */
class UbahKeteranganFotoArtikelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('keterangan'))) {
            $this->merge(['keterangan' => trim($this->input('keterangan'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['keterangan' => ['present', 'nullable', 'string', 'max:200']];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'keterangan.present' => 'Keterangan wajib dikirim (boleh kosong).',
            'keterangan.string'  => 'Keterangan foto harus berupa teks.',
            'keterangan.max'     => 'Keterangan foto maksimal :max karakter.',
        ];
    }
}
