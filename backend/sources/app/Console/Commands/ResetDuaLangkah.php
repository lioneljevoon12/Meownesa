<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\AuditLogger;
use App\Services\DuaLangkahService;
use Illuminate\Console\Command;

/**
 * Jalur pemulihan terakhir bila Super Admin kehilangan perangkat autentikator dan kode cadangannya (Super Admin tidak
 * bisa mereset dirinya lewat API). Hanya bisa dijalankan orang yang punya akses server.
 */
class ResetDuaLangkah extends Command
{
    protected $signature = 'akun:reset-2fa {email : Email akun yang 2FA-nya direset}';

    protected $description = 'Matikan verifikasi dua langkah sebuah akun dan keluarkan semua sesi loginnya.';

    public function handle(DuaLangkahService $dua): int
    {
        $user = User::where('email', mb_strtolower(trim((string) $this->argument('email'))))->first();

        if (! $user) {
            $this->error('Akun tidak ditemukan.');

            return self::FAILURE;
        }
        if (! $user->duaLangkahAktif()) {
            $this->warn('Verifikasi dua langkah akun ini memang tidak aktif.');

            return self::SUCCESS;
        }

        $dua->nonaktifkan($user);
        $user->tokens()->delete();
        AuditLogger::record($user, 'RESET_2FA_CLI', 'users', $user->id_user);

        $this->info("Verifikasi dua langkah {$user->email} dimatikan dan semua sesinya dikeluarkan.");

        return self::SUCCESS;
    }
}
