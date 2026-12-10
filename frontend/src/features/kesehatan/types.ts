export const JENIS_TINDAKAN = ['Sterilisasi', 'Vaksinasi', 'Pemeriksaan', 'Pemberian Vitamin', 'Obat Cacing', 'Obat Kutu', 'Penanganan Luka', 'Lainnya'] as const;
export type JenisTindakan = (typeof JENIS_TINDAKAN)[number];

/** Tindakan yang berulang, sehingga boleh punya tanggal jatuh tempo berikutnya (aturan backend). */
export const JENIS_BERULANG: readonly string[] = ['Vaksinasi', 'Obat Cacing', 'Obat Kutu', 'Pemberian Vitamin'];

export const JENDELA_HARI = [7, 14, 30, 60, 90] as const;

export type StatusTempo = 'terlambat' | 'hari_ini' | 'segera';

export interface JatuhTempo {
  id_kesehatan: number;
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string; lokasi: string | null };
  jenis_tindakan: JenisTindakan;
  tanggal_tindakan: string;
  jatuh_tempo: string;
  status: StatusTempo;
  terlambat_hari: number;
  sisa_hari: number;
}

export interface MetaJatuhTempo {
  total: number;
  jumlah_terlambat: number;
  jumlah_segera: number;
}

export interface RiwayatKesehatan {
  id_kesehatan: number;
  id_kucing: number;
  tanggal: string;
  jenis_tindakan: JenisTindakan;
  catatan: string | null;
  jatuh_tempo_berikutnya: string | null;
}

export interface PilihanKucing {
  id_kucing: number;
  kode_kucing: string;
  nama_kucing: string;
  lokasi: string | null;
}

export interface Prefill {
  idKucing: number;
  jenis: JenisTindakan;
}
