import { dataAdmin } from '@/lib/api-admin';
import { KANAL, PER_HALAMAN, STATUS, type FilterNotifikasi, type MetaNotifikasi, type Notifikasi } from './types';

export async function daftarNotifikasi(filter: FilterNotifikasi) {
  const res = await dataAdmin<Notifikasi[], MetaNotifikasi>('admin/notifikasi', { ...filter, per_page: PER_HALAMAN });
  return { notifikasi: res.data, meta: res.meta as MetaNotifikasi };
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterNotifikasi {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const kanal = KANAL.find((k) => k === satu(sp.kanal));
  const status = STATUS.find((s) => s === satu(sp.status));
  const jenis = satu(sp.jenis)?.slice(0, 50);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);

  return { kanal, status, jenis: jenis || undefined, page: Number.isInteger(halaman) && halaman > 0 ? halaman : undefined };
}
