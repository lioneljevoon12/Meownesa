<?php

namespace App\Console\Commands;

use App\Services\PrivasiRetensiService;
use Illuminate\Console\Command;

class BersihkanPrivasi extends Command
{
    protected $signature = 'privasi:bersihkan {--simulasi : Hanya hitung yang akan dibersihkan, tanpa menghapus}';

    protected $description = 'Hapus data pribadi dan berkas pelamar yang pengajuannya ditolak/dibatalkan lebih dari masa retensi.';

    public function handle(PrivasiRetensiService $privasi): int
    {
        if ($this->option('simulasi')) {
            $this->info('Akan dibersihkan: '.$privasi->jumlahJatuhTempo().' pengajuan (simulasi, tidak ada yang dihapus).');

            return self::SUCCESS;
        }

        $this->info('Pengajuan dibersihkan: '.$privasi->bersihkan());

        return self::SUCCESS;
    }
}
