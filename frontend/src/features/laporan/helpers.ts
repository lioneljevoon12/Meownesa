import type { TitikTren } from './types';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const BULAN_PERTAMA = '2020-01';

export const polaBulan = /^\d{4}-(0[1-9]|1[0-2])$/;

export function namaBulan(ym: string, singkat = false): string {
  const [t, b] = ym.split('-').map(Number);
  const nama = BULAN[b - 1] ?? ym;
  return `${singkat ? nama.slice(0, 3) : nama} ${t}`;
}

/** Geser "YYYY-MM" sejauh n bulan. */
export function geserBulan(ym: string, n: number): string {
  const [t, b] = ym.split('-').map(Number);
  const total = t * 12 + (b - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}

/** Bulan berjalan menurut WIB (laporan dan batas pemilih bulan mengikuti zona waktu bisnis, bukan peramban). */
export function bulanIniWib(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit' }).format(new Date()).slice(0, 7);
}

export const persen = (n: number | null | undefined) => (n === null || n === undefined ? '-' : `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(n)}%`);

export interface MetrikTren {
  kunci: keyof Omit<TitikTren, 'bulan'>;
  label: string;
  satuan: 'jumlah' | 'persen';
}

export const METRIK_TREN: MetrikTren[] = [
  { kunci: 'persen_tuntas', label: 'Feeding tuntas', satuan: 'persen' },
  { kunci: 'pengajuan_masuk', label: 'Pengajuan adopsi', satuan: 'jumlah' },
  { kunci: 'adopsi_selesai', label: 'Adopsi selesai', satuan: 'jumlah' },
  { kunci: 'tindakan_sterilisasi', label: 'Sterilisasi', satuan: 'jumlah' },
  { kunci: 'kucing_baru', label: 'Kucing baru', satuan: 'jumlah' },
  { kunci: 'kucing_tiada_hilang', label: 'Almarhum/hilang', satuan: 'jumlah' },
];

export const NAMA_JENIS_EKSPOR = {
  kucing: { judul: 'Data Kucing', keterangan: 'Seluruh populasi: identitas, status, lokasi, sterilisasi.', pakaiTanggal: false },
  feeding: { judul: 'Feeding Log', keterangan: 'Catatan pemberian makan per kucing atau lokasi.', pakaiTanggal: true },
  kesehatan: { judul: 'Riwayat Kesehatan', keterangan: 'Tindakan medis dan vaksinasi.', pakaiTanggal: true },
  adopsi: { judul: 'Pengajuan Adopsi', keterangan: 'Daftar pengajuan beserta status screening.', pakaiTanggal: true },
} as const;

/** Judul kolom contoh untuk berkas impor feeding. */
export const CONTOH_CSV_FEEDING = 'tanggal;status;lokasi;kode_kucing;kampus;catatan\n2026-12-01;Tuntas;Gedung A;;;Pagi hari\n2026-12-02;Belum;Gedung A;;;Hujan deras\n';
