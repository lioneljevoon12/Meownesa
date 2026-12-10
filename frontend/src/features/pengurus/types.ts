import type { Peran } from '@/lib/peran';

export const STATUS_AKUN = ['aktif', 'nonaktif', 'menunggu_aktivasi'] as const;
export type StatusAkun = (typeof STATUS_AKUN)[number];

export const PER_HALAMAN = 20;

export interface UserAkun {
  id_user: number;
  nama: string;
  email: string;
  role: Peran;
  role_label: string;
  status_akun: StatusAkun;
  dua_langkah_aktif: boolean;
  login_terakhir: string | null;
  dibuat_pada: string;
}

export interface RingkasanUndangan {
  jenis: string;
  status_pengiriman: 'PENDING' | 'TERKIRIM' | 'GAGAL';
  tanggal_dikirim: string | null;
  catatan_galat: string | null;
  dibuat_pada: string;
}

export interface AktivitasAkun {
  waktu_aktivitas: string | null;
  aktivitas: string;
  nama_tabel: string | null;
  id_data: number | null;
}

export interface DetailAkun extends UserAkun {
  sesi_aktif: number;
  undangan_terakhir: RingkasanUndangan | null;
  aktivitas_terakhir: AktivitasAkun[];
}

/** Hasil aksi yang mengirim email: akun dan status pengiriman undangannya (isi tautan tidak pernah dikirim backend). */
export type AkunDenganUndangan = UserAkun & { undangan?: RingkasanUndangan };

export interface MetaAkun {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_role: Record<Peran, number>;
  jumlah_per_status: Record<StatusAkun, number>;
}

export interface FilterAkun {
  role?: Peran;
  status?: StatusAkun;
  q?: string;
  page?: number;
}

export interface HakAkses {
  role: Peran;
  role_label: string;
  keterangan: string;
  akses: string[];
  jumlah_akun: number;
}
