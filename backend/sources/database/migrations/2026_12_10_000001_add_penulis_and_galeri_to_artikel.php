<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * CMS artikel: nama penulis/kontributor yang tampil di halaman publik (kosong = memakai nama tim),
     * dan galeri foto dokumentasi (banyak foto per artikel, berurutan, dengan keterangan).
     */
    public function up(): void
    {
        Schema::table('artikel', function (Blueprint $table) {
            $table->string('nama_penulis', 100)->nullable()->after('kategori');
        });

        Schema::create('artikel_foto', function (Blueprint $table) {
            $table->id('id_artikel_foto');
            $table->foreignId('id_artikel')->constrained('artikel', 'id_artikel')->cascadeOnDelete();
            $table->string('foto_url');
            $table->string('keterangan', 200)->nullable();
            $table->unsignedSmallInteger('urutan')->default(0);
            $table->timestamps();

            $table->index(['id_artikel', 'urutan'], 'artikel_foto_urutan_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('artikel_foto');
        Schema::table('artikel', function (Blueprint $table) {
            $table->dropColumn('nama_penulis');
        });
    }
};
