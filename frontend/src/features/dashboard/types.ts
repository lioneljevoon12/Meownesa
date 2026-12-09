export type LevelPeringatan = 'penting' | 'peringatan' | 'info';

export interface Peringatan {
  kode: string;
  level: LevelPeringatan;
  pesan: string;
  jumlah: number;
  /** Alamat relatif dari backend, mis. "admin/notifikasi?kanal=Email&status=GAGAL". */
  rujukan: string;
}

export interface StatistikDashboard {
  tanggal: string;
  diperbarui_pada: string;
  metrik: {
    total_kucing: { nilai: number; keterangan: string; per_status: Record<string, number> };
    siap_adopsi: { nilai: number };
    antrean_review: { nilai: number; menunggu: number; screening: number; menunggu_serah_terima: number };
    feeding_hari_ini: { nilai: number; tuntas: number; belum: number; terjadwal: number; total: number };
    persentase_sterilisasi: { nilai: number; sudah: number; belum: number; tidak_diketahui: number; total: number };
    pengingat_terlambat: { nilai: number; pemantauan_aktif: number };
  };
  peringatan: Peringatan[];
}

export interface AntreanAdopsi {
  id_pengajuan: number;
  nomor_pengajuan: string;
  nama_pemohon: string;
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string } | null;
  status_pengajuan: 'MENUNGGU' | 'SCREENING' | 'DISETUJUI';
  tanggal_pengajuan: string;
  hari_sejak_diajukan: number;
  tindakan_berikutnya: string;
}
