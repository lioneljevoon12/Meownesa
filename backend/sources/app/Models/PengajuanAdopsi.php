<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PengajuanAdopsi extends Model
{
    use HasFactory;

    /** DIBATALKAN = ditarik sendiri oleh pelamar (dev-backend-17); final, tidak bisa diatur admin lewat endpoint status. */
    public const STATUS = ['MENUNGGU', 'SCREENING', 'DISETUJUI', 'DITOLAK', 'SELESAI', 'DIBATALKAN'];

    /** Pengajuan yang masih berjalan: belum diputuskan admin. */
    public const STATUS_AKTIF = ['MENUNGGU', 'SCREENING'];

    /**
     * Perpindahan status yang boleh dilakukan admin. SELESAI hanya diset otomatis oleh pencatatan serah terima
     * (modul 09). DITOLAK bersifat final; DISETUJUI boleh dikoreksi kembali ke SCREENING atau dibatalkan (DITOLAK).
     */
    public const TRANSISI = [
        'MENUNGGU'  => ['SCREENING', 'DITOLAK'],
        'SCREENING' => ['DISETUJUI', 'DITOLAK'],
        'DISETUJUI' => ['SCREENING', 'DITOLAK'],
        'DITOLAK'   => [],
        'SELESAI'   => [],
        'DIBATALKAN' => [],
    ];

    /** Status yang "memegang" seekor kucing: hanya satu pengajuan boleh berstatus ini per kucing. */
    public const STATUS_MEMEGANG_KUCING = ['SCREENING', 'DISETUJUI'];

    /** Teks status untuk calon adopter di halaman pelacakan: [label, keterangan]. */
    public const TEKS_PUBLIK = [
        'MENUNGGU'  => ['Menunggu Pemeriksaan', 'Pengajuan Anda sudah kami terima dan menunggu diperiksa oleh pengurus Jaga Satwa.'],
        'SCREENING' => ['Sedang Diperiksa', 'Pengurus Jaga Satwa sedang memeriksa pengajuan Anda. Mohon tetap aktif di WhatsApp dan email.'],
        'DISETUJUI' => ['Disetujui', 'Selamat! Pengajuan Anda disetujui. Pengurus akan menghubungi Anda untuk proses serah terima.'],
        'DITOLAK'   => ['Tidak Disetujui', 'Mohon maaf, pengajuan Anda belum dapat kami setujui. Terima kasih atas minat dan kepedulian Anda.'],
        'DIBATALKAN' => ['Dibatalkan', 'Pengajuan ini sudah Anda tarik kembali. Anda dapat mengajukan lagi kapan saja bila kucingnya masih tersedia.'],
        'SELESAI'   => ['Adopsi Selesai', 'Serah terima telah dicatat. Terima kasih sudah memberi rumah baru bagi kucing kampus!'],
    ];

    protected $table = 'pengajuan_adopsi';
    protected $primaryKey = 'id_pengajuan';

    protected $fillable = [
        'id_kucing',
        'id_adopter',
        'nomor_pengajuan',
        'kode_tracking',
        'nama_pemohon',
        'nomor_whatsapp',
        'email',
        'alamat',
        'status_pengajuan',
        'tanggal_pengajuan',
    ];

    protected $casts = [
        'tanggal_pengajuan' => 'date',
        'diputuskan_pada'   => 'datetime',
        'dianonimkan_pada'  => 'datetime',
    ];

    /**
     * Retensi (dev-backend-20): saat status berpindah ke status akhir tanpa adopsi (DITOLAK/DIBATALKAN), catat waktunya
     * sebagai patokan hitungan hari penghapusan data pribadi. Dipasang di model agar SEMUA jalur tercakup (keputusan
     * admin, pelamar menarik, penutupan otomatis saat kucing diadopsi orang lain).
     */
    protected static function booted(): void
    {
        static::saving(function (self $p) {
            if ($p->isDirty('status_pengajuan') && $p->diputuskan_pada === null
                && in_array($p->status_pengajuan, config('privasi.status'), true)) {
                $p->diputuskan_pada = now();
            }
        });
    }

    /**
     * Tanggal (WIB, Y-m-d) data pribadi pelamar dijadwalkan terhapus; null bila tidak berlaku (status lain,
     * sudah terhapus, atau waktu keputusan tidak diketahui). Pembersihan berjalan sekali sehari, jadi penghapusan
     * nyata terjadi pada atau sedikit setelah tanggal ini.
     */
    public function akanDihapusPada(): ?string
    {
        if ($this->dianonimkan_pada !== null || $this->diputuskan_pada === null || ! in_array($this->status_pengajuan, config('privasi.status'), true)) {
            return null;
        }

        return $this->diputuskan_pada->copy()->setTimezone(PemberianMakan::ZONA_WAKTU)->addDays(config('privasi.retensi_hari'))->toDateString();
    }

    /** Data pribadi dan berkasnya sudah dihapus sesuai kebijakan retensi. */
    public function sudahDianonimkan(): bool
    {
        return $this->dianonimkan_pada !== null;
    }

    /* ================= RELASI ELOQUENT ================= */

    public function kucing(): BelongsTo
    {
        return $this->belongsTo(Kucing::class, 'id_kucing', 'id_kucing');
    }

    public function adopter(): BelongsTo
    {
        return $this->belongsTo(Adopter::class, 'id_adopter', 'id_adopter');
    }

    public function screeningAdopsi(): HasOne
    {
        return $this->hasOne(ScreeningAdopsi::class, 'id_pengajuan', 'id_pengajuan');
    }

    public function lampiranPengajuan(): HasMany
    {
        return $this->hasMany(LampiranPengajuan::class, 'id_pengajuan', 'id_pengajuan');
    }

    public function catatanPengajuan(): HasMany
    {
        return $this->hasMany(CatatanPengajuan::class, 'id_pengajuan', 'id_pengajuan');
    }

    public function serahTerima(): HasOne
    {
        return $this->hasOne(SerahTerima::class, 'id_pengajuan', 'id_pengajuan');
    }

    public function notifikasi(): HasMany
    {
        return $this->hasMany(Notifikasi::class, 'id_pengajuan', 'id_pengajuan');
    }
}
