import { dataAdmin } from '@/lib/api-admin';
import { ApiError } from '@/lib/api';
import { STATUS_KUCING, STATUS_STERIL, PER_HALAMAN, type FilterKucingAdmin, type KucingAdmin, type KucingAdminDetail, type RiwayatStatus } from './types';
import type { MetaHalaman } from '@/features/kucing/types';

export async function daftarKucingAdmin(filter: FilterKucingAdmin) {
  const { tampilan: _tampilan, ...query } = filter;
  void _tampilan;
  const res = await dataAdmin<KucingAdmin[], MetaHalaman>('admin/kucing', { ...query, per_page: PER_HALAMAN });
  return { kucing: res.data, meta: res.meta as MetaHalaman };
}

/** null bila kucing tidak ada (halaman memanggil notFound()). */
export async function detailKucingAdmin(id: string): Promise<KucingAdminDetail | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    return (await dataAdmin<KucingAdminDetail>(`admin/kucing/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function riwayatStatus(id: number) {
  return (await dataAdmin<RiwayatStatus[]>(`admin/kucing/${id}/riwayat-status`)).data;
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterKucingAdmin {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const kampus = satu(sp.id_kampus);
  const q = satu(sp.q)?.trim().slice(0, 100);

  return {
    q: q || undefined,
    id_kampus: kampus && /^\d{1,9}$/.test(kampus) ? kampus : undefined,
    status: STATUS_KUCING.find((s) => s === satu(sp.status)),
    jenis_kelamin: ['Jantan', 'Betina'].find((s) => s === satu(sp.jenis_kelamin)),
    status_steril: STATUS_STERIL.find((s) => s === satu(sp.status_steril)),
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
    tampilan: satu(sp.tampilan) === 'kartu' ? 'kartu' : undefined,
  };
}
