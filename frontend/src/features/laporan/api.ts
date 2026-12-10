import { dataAdmin } from '@/lib/api-admin';
import { JUMLAH_BULAN_TREN } from './types';
import { bulanIniWib, BULAN_PERTAMA, polaBulan } from './helpers';
import type { LaporanBulanan, TitikTren } from './types';

export const laporanBulanan = (bulan: string) => dataAdmin<LaporanBulanan>('admin/laporan/bulanan', { bulan }).then((r) => r.data);
export const trenLaporan = (jumlah: number) => dataAdmin<TitikTren[]>('admin/laporan/tren', { jumlah_bulan: jumlah }).then((r) => r.data);

type Sp = Record<string, string | string[] | undefined>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Nilai dari URL yang tidak sah diganti bawaan (bulan berjalan, 12 bulan), bukan diteruskan ke backend. */
export function periodeDariUrl(sp: Sp): { bulan: string; tren: number } {
  const ini = bulanIniWib();
  const b = satu(sp.bulan);
  const bulan = b && polaBulan.test(b) && b >= BULAN_PERTAMA && b <= ini ? b : ini;
  const t = Number.parseInt(satu(sp.tren) ?? '', 10);
  const tren = JUMLAH_BULAN_TREN.find((x) => x === t) ?? 12;
  return { bulan, tren };
}
