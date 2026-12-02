<?php

/*
| Retensi data pribadi pelamar adopsi (dev-backend-20).
|
| Pengajuan yang berakhir tanpa adopsi (DITOLAK, atau DIBATALKAN oleh pelamar sendiri) tidak lagi membutuhkan data
| pribadi pelamarnya. Sekian hari setelah berakhir, perintah `privasi:bersihkan` (terjadwal harian) menghapus nama,
| kontak, alamat, berkas lampiran (KTP dst.), hasil screening, catatan internal, dan riwayat notifikasinya.
| Pengajuan SELESAI (adopsi terjadi) TIDAK disentuh: itu bagian dari catatan serah terima.
*/
return [
    // Lama (hari) data pelamar disimpan setelah pengajuan ditolak/dibatalkan. Minimal 1.
    'retensi_hari' => max(1, (int) env('PRIVASI_RETENSI_HARI', 14)),

    // Status akhir yang dikenai retensi.
    'status' => ['DITOLAK', 'DIBATALKAN'],
];
