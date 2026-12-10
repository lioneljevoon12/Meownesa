export const STATUS_PEMBERIAN = ['Tuntas', 'Belum', 'Terjadwal'] as const;
export type StatusPemberian = (typeof STATUS_PEMBERIAN)[number];

export const TAMPIL = ['harian', 'matriks', 'rekap'] as const;
export type Tampil = (typeof TAMPIL)[number];

/** Kucing yang masih di kampus: satu-satunya yang boleh dicatat pemberian makannya (aturan backend). */
export const STATUS_DI_KAMPUS = ['Terdata', 'Tersedia', 'Proses Screening'];

export interface LokasiFeeding {
  id_lokasi: number;
  id_kampus: number;
  nama_lokasi: string;
  kampus: { id_kampus: number; nama_kampus: string } | null;
}

export interface KucingFeeding {
  id_kucing: number;
  kode_kucing: string;
  nama_kucing: string;
  id_lokasi: number;
  jenis_kelamin: string | null;
  status_steril: string | null;
  foto_utama: string | null;
}

export interface PemberianMakan {
  id_pemberian: number;
  tanggal: string;
  status_pemberian: StatusPemberian;
  catatan: string | null;
  lokasi: { id_lokasi: number; nama_lokasi: string; id_kampus: number; nama_kampus: string | null } | null;
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string } | null;
  dicatat_oleh: { id_user: number; nama: string } | null;
}

export interface Hitungan {
  tuntas: number;
  belum: number;
  terjadwal: number;
}

export interface Rekap {
  periode: 'mingguan' | 'bulanan';
  dari: string;
  sampai: string;
  ringkasan: Hitungan & { total: number; persen_tuntas: number | null };
  per_lokasi: (Hitungan & { id_lokasi: number; nama_lokasi: string | null; nama_kampus: string | null; total: number; persen_tuntas: number | null })[];
  per_petugas: (Hitungan & { id_user: number | null; nama: string | null; total: number; persen_tuntas: number | null })[];
  per_hari: (Hitungan & { tanggal: string })[];
}

export interface FilterFeeding {
  tampil: Tampil;
  tanggal: string;
  bulan: string;
  lokasi?: number;
  periode: 'mingguan' | 'bulanan';
}
