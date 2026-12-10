import type { Kondisi } from '@/features/pasca-adopsi/types';

export const STATUS_LAPORAN = ['MENUNGGU', 'DICATAT', 'DITOLAK'] as const;
export type StatusLaporan = (typeof STATUS_LAPORAN)[number];

export const NAMA_LAPORAN: Record<StatusLaporan, string> = { MENUNGGU: 'Menunggu', DICATAT: 'Dicatat', DITOLAK: 'Ditolak' };
export const PER_HALAMAN = 20;

export interface Laporan {
  id_laporan: number;
  id_serah_terima: number;
  status_laporan: StatusLaporan;
  tanggal_laporan: string;
  status_kondisi: Kondisi;
  catatan: string | null;
  /** Foto lampiran (privat): dibuka admin lewat permintaan bersesi; tiap pembukaan dicatat di audit log. */
  foto: { id_foto: number; unduh: string }[];
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string } | null;
  adopter: { nama: string; nomor_whatsapp: string | null; email: string | null } | null;
  id_pasca_adopsi: number | null;
  /** Untuk laporan yang dicatat: keterangan internal. Untuk yang ditolak: alasan yang dilihat adopter. */
  catatan_admin: string | null;
  ditinjau_pada: string | null;
  dikirim_pada: string | null;
}

export interface MetaLaporan {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_status: Record<StatusLaporan, number>;
}

/** Tanpa `status` di URL = tab Menunggu (antrean kerja); `semua` menampilkan seluruh laporan. */
export interface FilterLaporan {
  status: StatusLaporan | 'semua';
  page?: number;
}
