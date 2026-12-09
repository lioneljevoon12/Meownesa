import type { FotoKucing, Kucing } from '@/features/kucing/types';

export const STATUS_KUCING = ['Terdata', 'Tersedia', 'Proses Screening', 'Diadopsi', 'Hilang', 'Almarhum'] as const;
export const STATUS_STERIL = ['Sudah', 'Belum', 'Tidak Diketahui'] as const;
export const KELOMPOK_USIA = ['Kitten', 'Remaja', 'Dewasa'] as const;

export const PER_HALAMAN = 20;
export const MAKS_FOTO = 10;
export const MAKS_UKURAN_FOTO = 5 * 1024 * 1024;
export const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

export interface KucingAdmin extends Kucing {
  perkiraan_tanggal_lahir: string | null;
  jumlah_foto?: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface KucingAdminDetail extends KucingAdmin {
  galeri: FotoKucing[];
}

export interface FilterKucingAdmin {
  q?: string;
  id_kampus?: string;
  status?: string;
  jenis_kelamin?: string;
  status_steril?: string;
  page?: number;
  tampilan?: 'kartu';
}

export interface RiwayatStatus {
  id_riwayat_status: number;
  status_lama: string | null;
  status_baru: string;
  tanggal: string;
  alasan: string | null;
  oleh: { id_user: number; nama: string } | null;
}

export interface HasilMassal {
  ringkasan: { diubah: number; dilewati: number };
  hasil: { id_kucing: number; kode_kucing: string | null; status: 'diubah' | 'dilewati'; alasan?: string }[];
}

/** Isi formulir kucing (semua teks, sebelum diubah ke bentuk kiriman backend). */
export interface IsianKucing {
  nama_kucing: string;
  kode_kucing: string;
  id_kampus: string;
  id_lokasi: string;
  jenis_kelamin: string;
  kelompok_usia: string;
  warna_bulu: string;
  perkiraan_tanggal_lahir: string;
  status_steril: string;
  status_kucing: string;
  deskripsi: string;
  konfirmasi_sehat: boolean;
}
