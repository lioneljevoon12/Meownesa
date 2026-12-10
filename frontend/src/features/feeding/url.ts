import type { FilterFeeding } from './types';

export function hrefFeeding(f: FilterFeeding, ubah: Partial<FilterFeeding> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  if (g.tampil !== 'harian') q.set('tampil', g.tampil);
  if (g.tampil === 'harian' || g.tampil === 'rekap') q.set('tanggal', g.tanggal);
  if (g.tampil === 'matriks') q.set('bulan', g.bulan);
  if (g.lokasi) q.set('lokasi', String(g.lokasi));
  if (g.tampil === 'rekap') q.set('periode', g.periode);
  return `/admin/feeding?${q.toString()}`;
}
