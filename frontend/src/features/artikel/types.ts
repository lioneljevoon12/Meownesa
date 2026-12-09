export interface ArtikelRingkas {
  id_artikel: number;
  judul: string;
  slug: string;
  kategori: string | null;
  ringkasan: string | null;
  thumbnail_url: string | null;
  is_featured: boolean;
  is_pinned: boolean;
  tanggal_diterbitkan: string | null;
}

export interface ArtikelDetail extends ArtikelRingkas {
  /** Teks polos atau Markdown; tag HTML sudah dibuang backend saat disimpan. */
  isi: string;
}

export interface KategoriArtikel {
  kategori: string;
  jumlah: number;
}

export interface MetaArtikel {
  halaman: number;
  halaman_akhir: number;
  per_halaman: number;
  total: number;
}

export interface FilterArtikel {
  kategori?: string;
  q?: string;
  page?: string;
}
