export const STATUS_ARTIKEL = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const;
export type StatusArtikel = (typeof STATUS_ARTIKEL)[number];

/** Kategori yang diterima backend (Artikel::KATEGORI). */
export const KATEGORI_ARTIKEL = ['Edukasi & Kampanye', 'Kesehatan Veteriner', 'Panduan Adopsi', 'Informasi Kegiatan', 'Cerita Kucing'] as const;

export const MAKS_ISI = 50000;
export const PER_HALAMAN = 20;
/** Batas foto dalam satu galeri (Artikel::MAKS_FOTO_GALERI di backend). */
export const MAKS_FOTO_GALERI = 12;
export const MAKS_KETERANGAN_FOTO = 200;
export const MAKS_NAMA_PENULIS = 100;

export interface ArtikelAdmin {
  id_artikel: number;
  judul: string;
  slug: string;
  kategori: string | null;
  status_publikasi: StatusArtikel;
  is_featured: boolean;
  is_pinned: boolean;
  thumbnail_url: string | null;
  ringkasan: string | null;
  /** Nama penulis/kontributor yang tampil di web; null = Tim Jaga Satwa UNESA. */
  nama_penulis: string | null;
  /** Akun admin yang membuat artikel. */
  penulis: { id_user: number; nama: string } | null;
  jumlah_foto: number;
  tanggal_dibuat: string | null;
  tanggal_diterbitkan: string | null;
  diperbarui_pada: string | null;
}

export interface FotoGaleri {
  id_artikel_foto: number;
  url: string;
  keterangan: string | null;
  urutan: number;
}

export interface ArtikelAdminDetail extends ArtikelAdmin {
  isi: string;
  galeri: FotoGaleri[];
}

export interface MetaArtikelAdmin {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
  jumlah_per_status: Record<StatusArtikel, number>;
}

export interface FilterArtikelAdmin {
  status?: StatusArtikel;
  kategori?: string;
  q?: string;
  page?: number;
}
