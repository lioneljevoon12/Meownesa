<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// dev-backend-11: butuh cron `* * * * * php artisan schedule:run` di server.
// Pengingat dibuat tiap pagi (WIB); email PENDING (konfirmasi, status, pengingat) dikirim tiap 5 menit.
Schedule::command('notifikasi:ingatkan')->dailyAt('08:00')->timezone('Asia/Jakarta')->withoutOverlapping();
Schedule::command('notifikasi:kirim')->everyFiveMinutes()->withoutOverlapping();

// dev-backend-15: buang catatan penghapusan sinkronisasi offline yang sudah lewat masa simpan.
Schedule::command('sync:bersihkan')->dailyAt('03:00')->timezone('Asia/Jakarta')->withoutOverlapping();

// dev-backend-20: hapus data pribadi pelamar yang pengajuannya ditolak/dibatalkan lebih dari PRIVASI_RETENSI_HARI (bawaan 14 hari).
Schedule::command('privasi:bersihkan')->dailyAt('03:30')->timezone('Asia/Jakarta')->withoutOverlapping();
