import { dataAdmin } from '@/lib/api-admin';
import { KATEGORI_ARTIKEL, PER_HALAMAN, STATUS_ARTIKEL, type ArtikelAdmin, type FilterArtikelAdmin, type MetaArtikelAdmin } from './types';

export async function daftarArtikelAdmin(filter: FilterArtikelAdmin) {
  const res = await dataAdmin<ArtikelAdmin[], MetaArtikelAdmin>('admin/artikel', { ...filter, per_page: PER_HALAMAN });
  return { daftar: res.data, meta: res.meta as MetaArtikelAdmin };
}

/** Jumlah artikel utama (headline beranda) di seluruh daftar. */
export async function jumlahUnggulan(): Promise<number> {
  const res = await dataAdmin<unknown[], MetaArtikelAdmin>('admin/artikel', { featured: true, per_page: 1 });
  return res.meta?.total ?? 0;
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterArtikelAdmin {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const q = satu(sp.q)?.trim().slice(0, 100);
  return {
    status: STATUS_ARTIKEL.find((s) => s === satu(sp.status)),
    kategori: KATEGORI_ARTIKEL.find((k) => k === satu(sp.kategori)),
    q: q || undefined,
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
  };
}
