<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Verifikasi dua langkah (TOTP) opsional untuk admin dan Super Admin.
 * Rahasia dan kode cadangan disimpan terenkripsi/ter-hash, tidak pernah dikembalikan oleh API.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->text('totp_secret')->nullable()->after('password_hash');
            $table->timestamp('totp_dikonfirmasi_pada')->nullable()->after('totp_secret');
            // Counter langkah 30 detik terakhir yang dipakai: kode yang sama tidak bisa dipakai dua kali (anti-replay).
            $table->unsignedBigInteger('totp_counter_terakhir')->nullable()->after('totp_dikonfirmasi_pada');
            // Daftar hash kode cadangan sekali pakai (JSON).
            $table->text('totp_kode_cadangan')->nullable()->after('totp_counter_terakhir');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['totp_secret', 'totp_dikonfirmasi_pada', 'totp_counter_terakhir', 'totp_kode_cadangan']);
        });
    }
};
