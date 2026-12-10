export const KONDISI = ['Sehat', 'Perawatan', 'Sakit', 'Hilang', 'Meninggal'] as const;
export type Kondisi = (typeof KONDISI)[number];

export const STATUS_PEMANTAUAN = ['aktif', 'terlambat', 'selesai', 'berakhir'] as const;
export type StatusPemantauan = (typeof STATUS_PEMANTAUAN)[number];

export const PER_HALAMAN = 20;

export interface Pemantauan {
  id_serah_terima: number;
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string } | null;
  adopter: { nama: string; nomor_whatsapp: string | null; email: string | null } | null;
  tanggal_serah_terima: string;
  jumlah_update: number;
  update_terakhir: { id_pasca_adopsi: number; tanggal_update: string; status_kondisi: Kondisi } | null;
  kondisi_terkini: Kondisi | null;
  jatuh_tempo: string;
  terlambat_hari: number;
  masa_pemantauan_sampai: string;
  status_pemantauan: StatusPemantauan;
}

export interface MetaPemantauan {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_status: Record<StatusPemantauan, number>;
}

export interface CatatanKondisi {
  id_pasca_adopsi: number;
  id_serah_terima: number;
  tanggal_update: string;
  status_kondisi: Kondisi;
  catatan: string | null;
  dicatat_pada: string | null;
}

export interface RiwayatPemantauan {
  pemantauan: Pemantauan;
  riwayat: CatatanKondisi[];
}

/** Pilihan di formulir "Catat Follow-Up Baru". */
export interface PilihanAdopsi {
  id_serah_terima: number;
  nama_kucing: string;
  kode_kucing: string;
  nama_adopter: string;
}

export interface FilterPemantauan {
  status?: StatusPemantauan;
  kondisi?: Kondisi;
  q?: string;
  sort?: 'terbaru' | 'terlama';
  page?: number;
}
