import { ApiError } from '@/lib/api';
import { dataAdmin } from '@/lib/api-admin';
import { PER_HALAMAN, STATUS_PENGAJUAN, type Catatan, type FilterAdopsi, type MetaPengajuan, type Pengajuan, type PengajuanDetail, type SerahTerima } from './types';

export async function daftarPengajuan(filter: FilterAdopsi) {
  const res = await dataAdmin<Pengajuan[], MetaPengajuan>('admin/adopsi', { ...filter, per_page: PER_HALAMAN });
  return { pengajuan: res.data, meta: res.meta as MetaPengajuan };
}

async function atauNull<T>(janji: Promise<T>): Promise<T | null> {
  try {
    return await janji;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** null bila pengajuan tidak ada (halaman memanggil notFound()). */
export function detailPengajuan(id: string) {
  if (!/^\d{1,9}$/.test(id)) return Promise.resolve(null);
  return atauNull(dataAdmin<PengajuanDetail>(`admin/adopsi/${id}`).then((r) => r.data));
}

export const catatanPengajuan = (id: number) => dataAdmin<Catatan[]>(`admin/adopsi/${id}/catatan`).then((r) => r.data);
export const detailSerahTerima = (id: number) => dataAdmin<SerahTerima>(`admin/serah-terima/${id}`).then((r) => r.data);

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterAdopsi {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const q = satu(sp.q)?.trim().slice(0, 100);
  const kucing = satu(sp.id_kucing);

  return {
    status: STATUS_PENGAJUAN.find((s) => s === satu(sp.status)),
    q: q || undefined,
    sort: satu(sp.sort) === 'terbaru' ? 'terbaru' : undefined,
    id_kucing: kucing && /^\d{1,9}$/.test(kucing) ? kucing : undefined,
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
  };
}
