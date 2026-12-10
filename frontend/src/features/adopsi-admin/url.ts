import type { FilterAdopsi } from './types';

/** Alamat antrean dengan filter di URL. Berkas murni agar boleh dipakai komponen klien. */
export function hrefAdopsi(f: FilterAdopsi, ubah: Partial<FilterAdopsi> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  for (const k of ['status', 'q', 'sort', 'id_kucing'] as const) {
    if (g[k]) q.set(k, g[k]!);
  }
  if (g.page && g.page > 1) q.set('page', String(g.page));
  const s = q.toString();
  return s ? `/admin/adopsi?${s}` : '/admin/adopsi';
}
