export const PER_HALAMAN = 25;

export interface PenggunaAudit {
  id_user: number;
  nama: string;
  email: string;
  role: string;
  role_label: string;
}

export interface BarisAudit {
  id_audit: number;
  waktu_aktivitas: string | null;
  aktivitas: string;
  nama_tabel: string | null;
  id_data: number | null;
  /** null untuk percobaan masuk dengan email yang tidak terdaftar. */
  pengguna: PenggunaAudit | null;
}

export interface MetaAudit {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
}

export interface OpsiAudit {
  nama_tabel: string[];
  aktivitas: string[];
}

export interface FilterAudit {
  nama_tabel?: string;
  aktivitas?: string;
  id_user?: number;
  dari?: string;
  sampai?: string;
  sort?: 'terlama';
  page?: number;
}
