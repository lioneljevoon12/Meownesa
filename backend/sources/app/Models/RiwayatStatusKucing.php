<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Jejak satu perubahan status kucing (dev-backend-18). Diisi otomatis oleh model Kucing, tidak diubah lewat API. */
class RiwayatStatusKucing extends Model
{
    protected $table = 'riwayat_status_kucing';

    protected $primaryKey = 'id_riwayat_status';

    protected $fillable = ['id_kucing', 'status_lama', 'status_baru', 'tanggal', 'alasan', 'id_user'];

    protected $casts = ['tanggal' => 'date:Y-m-d'];

    public function kucing(): BelongsTo
    {
        return $this->belongsTo(Kucing::class, 'id_kucing', 'id_kucing');
    }

    public function pelaku(): BelongsTo
    {
        return $this->belongsTo(User::class, 'id_user', 'id_user');
    }
}
