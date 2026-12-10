import { ApiError } from '@/lib/api';
import { dataAdmin } from '@/lib/api-admin';
import { JENDELA_HARI, type JatuhTempo, type MetaJatuhTempo, type PilihanKucing, type RiwayatKesehatan } from './types';

export async function jatuhTempo(dalamHari: number) {
  const res = await dataAdmin<JatuhTempo[], MetaJatuhTempo>('admin/kesehatan/jatuh-tempo', { dalam_hari: dalamHari });
  return { daftar: res.data, meta: res.meta as MetaJatuhTempo };
}

export const riwayatKucing = (id: number) => dataAdmin<RiwayatKesehatan[]>(`admin/kucing/${id}/kesehatan`).then((r) => r.data);

/** null bila kucing tidak ada. */
export async function namaKucing(id: number): Promise<PilihanKucing | null> {
  try {
    const k = (await dataAdmin<{ id_kucing: number; kode_kucing: string; nama_kucing: string; lokasi: { nama_lokasi: string } | null }>(`admin/kucing/${id}`)).data;
    return { id_kucing: k.id_kucing, kode_kucing: k.kode_kucing, nama_kucing: k.nama_kucing, lokasi: k.lokasi?.nama_lokasi ?? null };
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Semua kucing (untuk memilih yang dicatat); kucing yang sudah tiada tetap boleh punya catatan historis. */
export async function pilihanKucing(): Promise<PilihanKucing[]> {
  const hasil: PilihanKucing[] = [];
  for (let page = 1; page <= 12; page++) {
    const res = await dataAdmin<{ id_kucing: number; kode_kucing: string; nama_kucing: string; status_kucing: string; lokasi: { nama_lokasi: string } | null }[], { halaman_akhir: number }>('admin/kucing', { per_page: 100, page });
    for (const k of res.data) {
      if (['Diadopsi', 'Hilang', 'Almarhum'].includes(k.status_kucing)) continue;
      hasil.push({ id_kucing: k.id_kucing, kode_kucing: k.kode_kucing, nama_kucing: k.nama_kucing, lokasi: k.lokasi?.nama_lokasi ?? null });
    }
    if (page >= (res.meta?.halaman_akhir ?? 1)) break;
  }
  return hasil;
}

export function filterDariUrl(sp: Record<string, string | string[] | undefined>) {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const hari = Number.parseInt(satu(sp.dalam) ?? '', 10);
  const kucing = satu(sp.kucing);
  return {
    dalam: (JENDELA_HARI as readonly number[]).includes(hari) ? hari : 14,
    kucing: kucing && /^\d{1,9}$/.test(kucing) ? Number(kucing) : undefined,
  };
}
