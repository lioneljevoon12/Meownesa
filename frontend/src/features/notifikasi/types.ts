export type KanalNotifikasi = 'Email' | 'WhatsApp';
export type StatusNotifikasi = 'PENDING' | 'TERKIRIM' | 'GAGAL';

export const KANAL: KanalNotifikasi[] = ['WhatsApp', 'Email'];
export const STATUS: StatusNotifikasi[] = ['PENDING', 'TERKIRIM', 'GAGAL'];

export interface Notifikasi {
  id_notifikasi: number;
  id_pengajuan: number | null;
  jenis_notifikasi: string;
  kanal: KanalNotifikasi;
  status_pengiriman: StatusNotifikasi;
  percobaan: number;
  catatan_galat: string | null;
  tanggal_dikirim: string | null;
  isi_pesan: string;
  penerima: { nama: string; nomor_whatsapp: string | null; email: string | null; nomor_pengajuan: string } | null;
  /** wa.me dengan isi pesan terisi; hanya ada untuk WhatsApp yang belum terkirim. */
  tautan_whatsapp: string | null;
  dibuat_pada: string | null;
}

export interface MetaNotifikasi {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_status: Record<StatusNotifikasi, number>;
}

export interface FilterNotifikasi {
  kanal?: KanalNotifikasi;
  status?: StatusNotifikasi;
  jenis?: string;
  page?: number;
}

export const PER_HALAMAN = 15;
