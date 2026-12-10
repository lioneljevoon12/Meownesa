<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Satu foto dokumentasi dalam galeri artikel. Berkas ada di disk `artikel_thumbnail` (folder upload/). */
class ArtikelFoto extends Model
{
    protected $table = 'artikel_foto';
    protected $primaryKey = 'id_artikel_foto';

    protected $fillable = ['id_artikel', 'foto_url', 'keterangan', 'urutan'];

    protected $casts = ['urutan' => 'integer'];

    public function artikel(): BelongsTo
    {
        return $this->belongsTo(Artikel::class, 'id_artikel', 'id_artikel');
    }
}
