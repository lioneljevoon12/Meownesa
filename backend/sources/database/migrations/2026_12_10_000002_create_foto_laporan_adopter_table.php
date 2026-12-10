<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Foto lampiran pada kabar kondisi adopter (maks. 3 per laporan). Berkasnya ada di disk privat `laporan_adopter`
     * (bukan di public/) dan hanya dibaca lewat endpoint berotorisasi: foto dari rumah adopter bisa memperlihatkan
     * orang atau isi rumah. `url_file` adalah path relatif terhadap disk itu, bukan URL.
     */
    public function up(): void
    {
        Schema::create('foto_laporan_adopter', function (Blueprint $table) {
            $table->id('id_foto');
            $table->foreignId('id_laporan')->constrained('laporan_adopter', 'id_laporan')->cascadeOnDelete();
            $table->string('url_file', 255);
            $table->unsignedTinyInteger('urutan')->default(1);
            $table->timestamps();

            $table->index(['id_laporan', 'urutan'], 'foto_laporan_adopter_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('foto_laporan_adopter');
    }
};
