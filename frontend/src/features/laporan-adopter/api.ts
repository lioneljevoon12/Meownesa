import { dataAdmin } from '@/lib/api-admin';
import { PER_HALAMAN, STATUS_LAPORAN, type FilterLaporan, type Laporan, type MetaLaporan } from './types';

export async function daftarLaporan(filter: FilterLaporan) {
  const res = await dataAdmin<Laporan[], MetaLaporan>('admin/laporan-adopter', {
    status: filter.status === 'semua' ? undefined : filter.status,
    page: filter.page,
    per_page: PER_HALAMAN,
  });
  return { daftar: res.data, meta: res.meta as MetaLaporan };
}

export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterLaporan {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const status = satu(sp.status);
  return {
    status: status === 'semua' ? 'semua' : (STATUS_LAPORAN.find((s) => s === status) ?? 'MENUNGGU'),
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
  };
}
