import type { FilterLaporan } from './types';

export function hrefLaporan(f: FilterLaporan, ubah: Partial<FilterLaporan> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  if (g.status !== 'MENUNGGU') q.set('status', g.status);
  if (g.page && g.page > 1) q.set('page', String(g.page));
  const s = q.toString();
  return s ? `/admin/laporan-adopter?${s}` : '/admin/laporan-adopter';
}
