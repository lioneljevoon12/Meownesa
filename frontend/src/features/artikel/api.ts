import { ApiError, get } from '@/lib/api';
import type { ArtikelDetail, ArtikelRingkas, FilterArtikel, KategoriArtikel, MetaArtikel } from './types';

export const PER_HALAMAN_ARTIKEL = 9;

/** Artikel diubah admin sesekali, jadi cukup disegarkan tiap menit. */
const REVALIDATE = 60;

export async function daftarArtikel(filter: FilterArtikel = {}, perHalaman = PER_HALAMAN_ARTIKEL) {
  const res = await get<ArtikelRingkas[], MetaArtikel>('artikel', { ...filter, per_page: perHalaman }, { revalidate: REVALIDATE });
  return { artikel: res.data, meta: res.meta as MetaArtikel };
}

export async function artikelUnggulan(limit = 3) {
  return (await get<ArtikelRingkas[]>('artikel/featured', { limit }, { revalidate: REVALIDATE })).data;
}

export async function daftarKategori() {
  return (await get<KategoriArtikel[]>('artikel/kategori', undefined, { revalidate: REVALIDATE })).data;
}

/** Null bila artikel tidak ada atau belum terbit (backend menjawab 404), agar halaman memanggil notFound(). */
export async function detailArtikel(slug: string): Promise<ArtikelDetail | null> {
  // Dua slug ini dicadangkan backend untuk endpoint daftar (/artikel/featured, /artikel/kategori), bukan artikel.
  if (slug === 'featured' || slug === 'kategori') return null;
  try {
    return (await get<ArtikelDetail>(`artikel/${encodeURIComponent(slug)}`, undefined, { revalidate: REVALIDATE })).data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 422)) return null;
    throw e;
  }
}
