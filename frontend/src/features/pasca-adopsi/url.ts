import type { FilterPemantauan } from './types';

/** Alamat daftar pemantauan dengan filter di URL. Berkas murni agar boleh dipakai komponen klien. */
export function hrefPemantauan(f: FilterPemantauan, ubah: Partial<FilterPemantauan> & { riwayat?: number } = {}) {
  const { riwayat, ...ubahFilter } = ubah;
  const g = { ...f, ...ubahFilter };
  const q = new URLSearchParams();
  for (const k of ['status', 'kondisi', 'q', 'sort'] as const) {
    if (g[k]) q.set(k, g[k]!);
  }
  if (g.page && g.page > 1) q.set('page', String(g.page));
  if (riwayat) q.set('riwayat', String(riwayat));
  const s = q.toString();
  return s ? `/admin/pasca-adopsi?${s}` : '/admin/pasca-adopsi';
}
