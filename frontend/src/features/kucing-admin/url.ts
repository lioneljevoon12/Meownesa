import type { FilterKucingAdmin } from './types';

/** Alamat daftar kucing dengan filter di URL. Berkas murni agar boleh dipakai komponen klien. */
export function hrefKucing(f: FilterKucingAdmin, ubah: Partial<FilterKucingAdmin> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  for (const k of ['q', 'id_kampus', 'status', 'jenis_kelamin', 'status_steril', 'tampilan'] as const) {
    if (g[k]) q.set(k, g[k]!);
  }
  if (g.page && g.page > 1) q.set('page', String(g.page));
  const s = q.toString();
  return s ? `/admin/kucing?${s}` : '/admin/kucing';
}
