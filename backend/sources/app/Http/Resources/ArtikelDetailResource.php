<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

/**
 * Artikel lengkap untuk publik. `isi` adalah teks polos/Markdown (tag HTML dibuang saat disimpan);
 * frontend merendernya sebagai teks atau Markdown, bukan sebagai HTML mentah.
 *
 * @mixin \App\Models\Artikel
 */
class ArtikelDetailResource extends ArtikelResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return parent::toArray($request) + [
            'isi'          => $this->isi,
            'nama_penulis' => $this->nama_penulis,
            'galeri'       => self::galeri($this->resource),
        ];
    }

    /**
     * Foto galeri berurutan. Dipakai juga oleh resource admin agar bentuknya sama.
     *
     * @return array<int, array<string, mixed>>
     */
    public static function galeri(\App\Models\Artikel $artikel): array
    {
        return $artikel->loadMissing('foto')->foto->map(fn ($f) => [
            'id_artikel_foto' => $f->id_artikel_foto,
            'url'             => asset($f->foto_url),
            'keterangan'      => $f->keterangan,
            'urutan'          => $f->urutan,
        ])->values()->all();
    }
}
