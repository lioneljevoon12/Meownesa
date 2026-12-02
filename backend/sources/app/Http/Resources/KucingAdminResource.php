<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

/** Data kucing untuk ADMIN: semua status plus timestamp dan jumlah foto. */
class KucingAdminResource extends KucingResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'perkiraan_tanggal_lahir' => $this->perkiraan_tanggal_lahir?->format('Y-m-d'),
            'jumlah_foto' => $this->whenCounted('fotoKucing'),
            'created_at'  => $this->created_at?->toIso8601String(),
            'updated_at'  => $this->updated_at?->toIso8601String(),
        ]);
    }
}
