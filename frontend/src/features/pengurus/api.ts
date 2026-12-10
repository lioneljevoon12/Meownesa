import { dataAdmin } from '@/lib/api-admin';
import type { Peran } from '@/lib/peran';
import { PERAN_FILTER } from './helpers';
import { PER_HALAMAN, STATUS_AKUN, type FilterAkun, type HakAkses, type MetaAkun, type UserAkun } from './types';

export async function daftarAkun(filter: FilterAkun) {
  const res = await dataAdmin<UserAkun[], MetaAkun>('superadmin/users', { ...filter, per_page: PER_HALAMAN });
  return { daftar: res.data, meta: res.meta as MetaAkun };
}

export async function matriksHakAkses() {
  const res = await dataAdmin<HakAkses[]>('superadmin/hak-akses');
  return res.data;
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterAkun {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const q = satu(sp.q)?.trim().slice(0, 100);
  return {
    role: PERAN_FILTER.find((r): r is Peran => r === satu(sp.role)),
    status: STATUS_AKUN.find((s) => s === satu(sp.status)),
    q: q || undefined,
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
  };
}
