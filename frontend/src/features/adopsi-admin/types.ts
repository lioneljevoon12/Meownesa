export const STATUS_PENGAJUAN = ['MENUNGGU', 'SCREENING', 'DISETUJUI', 'DITOLAK', 'SELESAI', 'DIBATALKAN'] as const;
export type StatusPengajuan = (typeof STATUS_PENGAJUAN)[number];

export const HASIL_SCREENING = ['Lolos', 'Ragu', 'Tidak Lolos'] as const;
export type HasilScreening = (typeof HASIL_SCREENING)[number];

export const KRITERIA = [
  { kunci: 'kelayakan_hunian', label: 'Kelayakan hunian dan izin keluarga', contoh: 'Rumah pribadi, semua penghuni setuju dan tidak ada alergi.' },
  { kunci: 'kestabilan_ekonomi', label: 'Kestabilan ekonomi', contoh: 'Karyawan tetap, mampu menanggung pakan dan klinik.' },
  { kunci: 'pemahaman_perawatan', label: 'Pemahaman perawatan dan rencana pakan', contoh: 'Indoor, pakan bergizi, paham jadwal vaksin.' },
  { kunci: 'sikap_proklinik', label: 'Sikap terhadap dokter hewan', contoh: 'Bersedia periksa rutin dan siap menandatangani surat adopsi.' },
] as const;
export type KunciKriteria = (typeof KRITERIA)[number]['kunci'];

export const PER_HALAMAN = 20;

export interface KucingPengajuan {
  id_kucing: number;
  kode_kucing: string;
  nama_kucing: string;
  status_kucing: string;
  foto_utama: string | null;
}

export interface Pengajuan {
  id_pengajuan: number;
  nomor_pengajuan: string;
  status_pengajuan: StatusPengajuan;
  status_label: string;
  tanggal_pengajuan: string;
  nama_pemohon: string;
  nomor_whatsapp: string | null;
  email: string | null;
  kucing: KucingPengajuan | null;
  jumlah_lampiran?: number;
  hasil_screening?: HasilScreening | null;
}

export interface MetaPengajuan {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_status: Record<StatusPengajuan, number>;
}

export interface Lampiran {
  id_lampiran: number;
  jenis_lampiran: string;
  unduh: string;
}

export interface Screening {
  id_screening: number;
  id_pengajuan: number;
  kelayakan_hunian: string | null;
  kestabilan_ekonomi: string | null;
  pemahaman_perawatan: string | null;
  sikap_proklinik: string | null;
  hasil_screening: HasilScreening;
  tanggal_screening: string;
  petugas?: { id_user: number; nama: string } | null;
  diperbarui_pada: string | null;
}

export interface PengajuanDetail extends Omit<Pengajuan, 'hasil_screening'> {
  data_dihapus: boolean;
  akan_dihapus_pada: string | null;
  alamat: string | null;
  kode_tracking: string | null;
  lampiran: Lampiran[];
  serah_terima: { id_serah_terima: number; tanggal_serah_terima: string } | null;
  screening: Screening | null;
  notifikasi: { jenis_notifikasi: string; kanal: string; status_pengiriman: string; dibuat_pada: string | null }[];
  created_at: string | null;
  updated_at: string | null;
}

export interface Catatan {
  id_catatan: number;
  id_pengajuan: number;
  jenis: 'Catatan' | 'Kunjungan Rumah';
  isi: string;
  tanggal_kunjungan: string | null;
  penulis: { id_user: number; nama: string } | null;
  dibuat_pada: string | null;
}

export interface BerkasSerahTerima {
  ada: boolean;
  unduh: string | null;
}

export interface SerahTerima {
  id_serah_terima: number;
  id_pengajuan: number;
  tanggal_serah_terima: string;
  status_serah_terima: string;
  berkas: { dokumen_perjanjian: BerkasSerahTerima; foto_serah_terima: BerkasSerahTerima };
  adopter: {
    id_adopter: number;
    status_adopter: string;
    tanggal_menjadi_adopter: string;
    akun: { id_user: number; email: string; status_akun: string } | null;
  } | null;
}

export interface EfekSerahTerima {
  status_kucing: string;
  akun_adopter: 'dibuat' | 'sudah_ada';
  menunggu_aktivasi: boolean;
  pengajuan_lain_ditutup: number;
}

export interface FilterAdopsi {
  status?: StatusPengajuan;
  q?: string;
  sort?: 'terbaru';
  page?: number;
  id_kucing?: string;
}
