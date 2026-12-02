<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * dev-backend-18: data operasional yang sebelumnya belum tercatat.
     *  - pemberian_makan.id_user          : siapa petugas yang mencatat (akuntabilitas per relawan).
     *  - riwayat_kesehatan.jatuh_tempo_berikutnya : tanggal booster/ulang (vaksin, obat cacing/kutu, vitamin).
     *  - kucing.warna_bulu, perkiraan_tanggal_lahir : profil kucing (usia diperkirakan, bukan pasti).
     *  - riwayat_status_kucing            : jejak tiap perubahan status kucing (kapan, siapa, mengapa).
     */
    public function up(): void
    {
        Schema::table('pemberian_makan', function (Blueprint $table) {
            $table->foreignId('id_user')->nullable()->after('id_lokasi')->constrained('users', 'id_user')->nullOnDelete();
        });

        Schema::table('riwayat_kesehatan', function (Blueprint $table) {
            $table->date('jatuh_tempo_berikutnya')->nullable()->after('tanggal');
            $table->index('jatuh_tempo_berikutnya', 'riwayat_kesehatan_jatuh_tempo_index');
        });

        Schema::table('kucing', function (Blueprint $table) {
            $table->string('warna_bulu', 60)->nullable()->after('kelompok_usia');
            $table->date('perkiraan_tanggal_lahir')->nullable()->after('warna_bulu');
        });

        Schema::create('riwayat_status_kucing', function (Blueprint $table) {
            $table->id('id_riwayat_status');
            $table->foreignId('id_kucing')->constrained('kucing', 'id_kucing')->cascadeOnDelete();
            $table->string('status_lama', 30)->nullable();
            $table->string('status_baru', 30);
            $table->date('tanggal');                                // kapan kejadiannya (bisa lebih awal dari saat dicatat)
            $table->string('alasan', 500)->nullable();
            $table->foreignId('id_user')->nullable()->constrained('users', 'id_user')->nullOnDelete();   // null = dipicu sistem/pelamar (bukan admin login)
            $table->timestamps();

            $table->index(['id_kucing', 'tanggal'], 'riwayat_status_kucing_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_status_kucing');

        Schema::table('kucing', fn (Blueprint $table) => $table->dropColumn(['warna_bulu', 'perkiraan_tanggal_lahir']));

        Schema::table('riwayat_kesehatan', function (Blueprint $table) {
            $table->dropIndex('riwayat_kesehatan_jatuh_tempo_index');
            $table->dropColumn('jatuh_tempo_berikutnya');
        });

        Schema::table('pemberian_makan', function (Blueprint $table) {
            $table->dropConstrainedForeignId('id_user');
        });
    }
};
