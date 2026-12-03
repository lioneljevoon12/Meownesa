export type StatusKucing = 'Tersedia' | 'Terdata' | string;
export type JenisKelamin = 'Jantan' | 'Betina';
export type KelompokUsia = 'Kitten' | 'Remaja' | 'Dewasa';
export type StatusSteril = 'Sudah' | 'Belum' | 'Tidak Diketahui';

export interface LokasiRingkas {
  id_lokasi: number;
  nama_lokasi: string;
  id_kampus: number;
  nama_kampus: string;
}

export interface Kucing {
  id_kucing: number;
  kode_kucing: string;
  nama_kucing: string;
  jenis_kelamin: JenisKelamin | null;
  kelompok_usia: KelompokUsia | null;
  warna_bulu: string | null;
  perkiraan_usia_bulan: number | null;
  status_steril: StatusSteril | null;
  status_kucing: StatusKucing;
  status_label: string;
  deskripsi: string | null;
  lokasi: LokasiRingkas | null;
  foto_utama: string | null;
}

export interface FotoKucing {
  id_foto_kucing: number;
  url: string;
  is_utama: boolean;
}

export interface KucingDetail extends Kucing {
  galeri: FotoKucing[];
}

export interface MetaHalaman {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
}

export interface Kampus {
  id_kampus: number;
  nama_kampus: string;
  jumlah_lokasi: number;
  jumlah_kucing: number;
}

export interface Lokasi {
  id_lokasi: number;
  id_kampus: number;
  nama_lokasi: string;
  jumlah_kucing: number;
}

/** Filter katalog; nilai kosong berarti tidak disaring. */
export interface FilterKucing {
  q?: string;
  id_kampus?: string;
  id_lokasi?: string;
  status?: string;
  jenis_kelamin?: string;
  kelompok_usia?: string;
  status_steril?: string;
  sort?: string;
  page?: string;
}
