<?php

namespace App\Http\Requests;

use App\Models\PascaAdopsi;
use App\Services\FotoLaporanAdopterService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

/** Adopter mengirim kabar kondisi kucingnya. Selain "Sehat", kondisi wajib dijelaskan (sama dengan aturan pemantauan). */
class KirimLaporanAdopterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('catatan'))) {
            $this->merge(['catatan' => trim($this->input('catatan'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status_kondisi' => ['required', 'string', Rule::in(PascaAdopsi::STATUS)],
            'catatan'        => ['nullable', 'string', 'max:2000'],
            // Opsional: sampai 3 foto (multipart, field `foto[]`). Jenis dicek dari isi berkas; hasil akhir di-encode ulang.
            'foto'           => ['nullable', 'array', 'max:'.FotoLaporanAdopterService::MAKS_FOTO],
            'foto.*'         => FotoLaporanAdopterService::aturanFoto(),
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v) {
            if ($this->input('status_kondisi') !== 'Sehat' && trim((string) $this->input('catatan')) === '' && ! $v->errors()->has('status_kondisi')) {
                $v->errors()->add('catatan', 'Jelaskan kondisinya di catatan bila kucing tidak dalam keadaan sehat.');
            }
        });
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'required'              => ':Attribute wajib diisi.',
            'string'                => ':Attribute harus berupa teks.',
            'max'                   => ':Attribute maksimal :max karakter.',
            'status_kondisi.in'     => 'Kondisi harus salah satu dari: '.implode(', ', PascaAdopsi::STATUS).'.',
            'foto.array'            => 'Foto harus dikirim sebagai daftar berkas (field: foto[]).',
            'foto.max'              => 'Foto maksimal '.FotoLaporanAdopterService::MAKS_FOTO.' berkas per kabar.',
            'foto.*.file'           => 'Foto harus berupa berkas.',
            'foto.*.uploaded'       => 'Foto gagal diunggah. Pastikan ukuran tiap foto tidak lebih dari 5 MB.',
            'foto.*.mimetypes'      => 'Format foto harus JPG, PNG, atau WebP.',
            'foto.*.mimes'          => 'Format foto harus JPG, PNG, atau WebP.',
            'foto.*.max'            => 'Ukuran tiap foto maksimal 5 MB.',
            'foto.*.dimensions'     => 'Dimensi foto minimal 200x200 px dan maksimal 6000x6000 px.',
        ];
    }

    /** @return array<string, string> */
    public function attributes(): array
    {
        return ['status_kondisi' => 'kondisi'];
    }
}
