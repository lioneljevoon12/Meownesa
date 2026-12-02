<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * dev-backend-20: retensi data pribadi pelamar yang tidak jadi mengadopsi.
     *  - diputuskan_pada  : kapan pengajuan berakhir (DITOLAK / DIBATALKAN); patokan hitungan 14 hari.
     *  - dianonimkan_pada : kapan data pribadi dan berkasnya dihapus oleh `privasi:bersihkan` (null = belum).
     */
    public function up(): void
    {
        Schema::table('pengajuan_adopsi', function (Blueprint $table) {
            $table->timestamp('diputuskan_pada')->nullable()->after('tanggal_pengajuan');
            $table->timestamp('dianonimkan_pada')->nullable()->after('diputuskan_pada');
            $table->index(['status_pengajuan', 'diputuskan_pada'], 'pengajuan_adopsi_retensi_index');
        });

        // Pengajuan yang sudah berakhir sebelum modul ini: waktu pembaruan terakhir ialah perkiraan terbaik saat keputusannya (status akhir tidak berubah lagi).
        DB::table('pengajuan_adopsi')->whereIn('status_pengajuan', ['DITOLAK', 'DIBATALKAN'])->update(['diputuskan_pada' => DB::raw('updated_at')]);
    }

    public function down(): void
    {
        Schema::table('pengajuan_adopsi', function (Blueprint $table) {
            $table->dropIndex('pengajuan_adopsi_retensi_index');
            $table->dropColumn(['diputuskan_pada', 'dianonimkan_pada']);
        });
    }
};
