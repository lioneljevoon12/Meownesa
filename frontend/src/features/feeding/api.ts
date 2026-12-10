import { get } from '@/lib/api';
import { dataAdmin } from '@/lib/api-admin';
import { bulanSah, hariDalamBulan, hariIniWib, tanggalSah } from './tanggal';
import { STATUS_DI_KAMPUS, TAMPIL, type FilterFeeding, type KucingFeeding, type LokasiFeeding, type PemberianMakan, type Rekap } from './types';

export const daftarLokasi = () => get<LokasiFeeding[]>('lokasi').then((r) => r.data);

interface MetaHalaman { halaman_akhir: number }

/** Ambil semua halaman (maksimal `batas`), karena papan harus memuat seluruh titik dalam satu layar. */
async function semuaHalaman<T>(path: string, query: Record<string, string | number | undefined>, batas = 12): Promise<T[]> {
  const hasil: T[] = [];
  for (let page = 1; page <= batas; page++) {
    const res = await dataAdmin<T[], MetaHalaman>(path, { ...query, per_page: 100, page });
    hasil.push(...res.data);
    if (page >= (res.meta?.halaman_akhir ?? 1)) break;
  }
  return hasil;
}

export async function kucingDiKampus(idLokasi?: number): Promise<KucingFeeding[]> {
  const semua = await semuaHalaman<{
    id_kucing: number; kode_kucing: string; nama_kucing: string; status_kucing: string; jenis_kelamin: string | null;
    status_steril: string | null; foto_utama: string | null; lokasi: { id_lokasi: number } | null;
  }>('admin/kucing', { id_lokasi: idLokasi });

  return semua
    .filter((k) => STATUS_DI_KAMPUS.includes(k.status_kucing) && k.lokasi)
    .map((k) => ({
      id_kucing: k.id_kucing, kode_kucing: k.kode_kucing, nama_kucing: k.nama_kucing, id_lokasi: k.lokasi!.id_lokasi,
      jenis_kelamin: k.jenis_kelamin, status_steril: k.status_steril, foto_utama: k.foto_utama,
    }));
}

export const feedingTanggal = (tanggal: string) => semuaHalaman<PemberianMakan>('admin/feeding', { tanggal });
export const feedingRentang = (dari: string, sampai: string, idLokasi: number) => semuaHalaman<PemberianMakan>('admin/feeding', { dari, sampai, id_lokasi: idLokasi });
export const rekapFeeding = (f: FilterFeeding) =>
  dataAdmin<Rekap>('admin/feeding/rekap', { periode: f.periode, tanggal: f.tanggal, id_lokasi: f.lokasi }).then((r) => r.data);

export function bulanRentang(bulan: string): [string, string] {
  const hari = hariDalamBulan(bulan);
  return [hari[0], hari[hari.length - 1]];
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterFeeding {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const hariIni = hariIniWib();
  const tanggal = satu(sp.tanggal);
  const bulan = satu(sp.bulan);
  const lokasi = satu(sp.lokasi);

  return {
    tampil: TAMPIL.find((t) => t === satu(sp.tampil)) ?? 'harian',
    tanggal: tanggalSah(tanggal) ? tanggal : hariIni,
    bulan: bulanSah(bulan) ? bulan : hariIni.slice(0, 7),
    lokasi: lokasi && /^\d{1,9}$/.test(lokasi) ? Number(lokasi) : undefined,
    periode: satu(sp.periode) === 'bulanan' ? 'bulanan' : 'mingguan',
  };
}
