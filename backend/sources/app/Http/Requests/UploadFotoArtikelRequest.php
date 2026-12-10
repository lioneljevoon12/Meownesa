<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Foto galeri artikel: aturan berkas sama dengan thumbnail (JPG/PNG/WebP, maks. 5 MB, 200-6000 px),
 * ditambah keterangan opsional. Batas jumlah foto per artikel dicek di controller.
 */
class UploadFotoArtikelRequest extends FormRequest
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
        return [
            'foto'       => UploadThumbnailArtikelRequest::aturanBerkas(true),
            'keterangan' => ['nullable', 'string', 'max:200'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        $pesan = [];
        foreach (UploadThumbnailArtikelRequest::pesanBerkas() as $kunci => $teks) {
            $pesan[str_replace('thumbnail', 'foto', $kunci)] = str_replace(['thumbnail', 'Thumbnail'], ['foto', 'Foto'], $teks);
        }

        return $pesan + ['keterangan.max' => 'Keterangan foto maksimal :max karakter.', 'keterangan.string' => 'Keterangan foto harus berupa teks.'];
    }
}
