import { ApiError, get } from '@/lib/api';
import type { FilterKucing, Kampus, Kucing, KucingDetail, Lokasi, MetaHalaman } from './types';

export const PER_HALAMAN = 12;

export async function daftarKucing(filter: FilterKucing = {}, perHalaman = PER_HALAMAN) {
  const res = await get<Kucing[], MetaHalaman>('kucing', {
    ...filter,
    per_page: perHalaman,
  });
  return { kucing: res.data, meta: res.meta as MetaHalaman };
}

/** Mengembalikan null bila kucing tidak ada, agar halaman bisa memanggil notFound(). */
export async function detailKucing(id: string): Promise<KucingDetail | null> {
  try {
    const res = await get<KucingDetail>(`kucing/${encodeURIComponent(id)}`);
    return res.data;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 422)) return null;
    throw e;
  }
}

export interface RiwayatKesehatan {
  tanggal: string;
  jenis_tindakan: string;
  catatan: string | null;
}

export async function riwayatKesehatan(id: number): Promise<RiwayatKesehatan[]> {
  return (await get<RiwayatKesehatan[]>(`kucing/${id}/kesehatan`)).data;
}

export async function daftarKampus() {
  return (await get<Kampus[]>('kampus')).data;
}

export async function daftarLokasi() {
  return (await get<Lokasi[]>('lokasi')).data;
}
