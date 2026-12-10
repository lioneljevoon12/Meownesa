import type { FilterAudit } from './types';

/** Alamat audit log dengan filter di URL. Berkas murni agar boleh dipakai komponen klien. */
export function hrefAudit(f: FilterAudit, ubah: Partial<FilterAudit> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  for (const k of ['nama_tabel', 'aktivitas', 'dari', 'sampai', 'sort'] as const) {
    if (g[k]) q.set(k, g[k]!);
  }
  if (g.id_user) q.set('id_user', String(g.id_user));
  if (g.page && g.page > 1) q.set('page', String(g.page));
  const s = q.toString();
  return s ? `/admin/audit?${s}` : '/admin/audit';
}

export const adaFilterAudit = (f: FilterAudit) => !!(f.nama_tabel || f.aktivitas || f.id_user || f.dari || f.sampai);
