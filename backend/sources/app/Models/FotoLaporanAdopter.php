<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Satu foto lampiran pada kabar kondisi adopter. `url_file` = path di disk privat, bukan URL publik. */
class FotoLaporanAdopter extends Model
{
    protected $table = 'foto_laporan_adopter';

    protected $primaryKey = 'id_foto';

    protected $fillable = ['id_laporan', 'url_file', 'urutan'];

    protected $hidden = ['url_file'];

    public function laporan(): BelongsTo
    {
        return $this->belongsTo(LaporanAdopter::class, 'id_laporan', 'id_laporan');
    }
}
