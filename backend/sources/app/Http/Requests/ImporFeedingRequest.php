<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** Impor feeding dari CSV: berkas (maks 2 MB) dan `simulasi` (periksa saja, tanpa menyimpan). */
class ImporFeedingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Ekstensi (bukan MIME): Excel sering mengirim CSV sebagai application/vnd.ms-excel.
            'berkas'   => ['required', 'file', 'extensions:csv,txt', 'max:2048'],
            'simulasi' => ['nullable', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'berkas.required'   => 'Berkas CSV wajib diunggah.',
            'berkas.file'       => 'Berkas tidak valid.',
            'berkas.extensions' => 'Berkas harus berekstensi .csv atau .txt.',
            'berkas.max'        => 'Ukuran berkas maksimal 2 MB.',
            'simulasi.boolean'  => 'Simulasi harus berupa true atau false.',
        ];
    }
}
