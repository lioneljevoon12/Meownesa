import { ApiError } from '@/lib/api';
import { dataAdmin } from '@/lib/api-admin';
import { KONDISI, PER_HALAMAN, STATUS_PEMANTAUAN, type FilterPemantauan, type MetaPemantauan, type Pemantauan, type PilihanAdopsi, type RiwayatPemantauan } from './types';

export async function daftarPemantauan(filter: FilterPemantauan) {
  const res = await dataAdmin<Pemantauan[], MetaPemantauan>('admin/pasca-adopsi', { ...filter, per_page: PER_HALAMAN });
  return { daftar: res.data, meta: res.meta as MetaPemantauan };
}

/** null bila adopsinya tidak ada. */
export async function riwayatAdopsi(id: number): Promise<RiwayatPemantauan | null> {
  try {
    return (await dataAdmin<RiwayatPemantauan>(`admin/pasca-adopsi/${id}/riwayat`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Semua adopsi yang masih bisa dicatat (yang sudah berakhir karena kucing meninggal tidak menerima pembaruan baru). */
export async function pilihanAdopsi(): Promise<PilihanAdopsi[]> {
  const hasil: PilihanAdopsi[] = [];
  for (let page = 1; page <= 12; page++) {
    const res = await dataAdmin<Pemantauan[], MetaPemantauan>('admin/pasca-adopsi', { per_page: 100, page, sort: 'terbaru' });
    for (const p of res.data) {
      if (p.status_pemantauan === 'berakhir' || !p.kucing) continue;
      hasil.push({ id_serah_terima: p.id_serah_terima, nama_kucing: p.kucing.nama_kucing, kode_kucing: p.kucing.kode_kucing, nama_adopter: p.adopter?.nama ?? 'Adopter' });
    }
    if (page >= (res.meta?.halaman_akhir ?? 1)) break;
  }
  return hasil;
}

/** Jumlah laporan adopter yang menunggu ditinjau (lencana tab). */
export async function jumlahLaporanMenunggu(): Promise<number> {
  const res = await dataAdmin<unknown[], { jumlah_per_status: Record<string, number> }>('admin/laporan-adopter', { status: 'MENUNGGU', per_page: 1 });
  return res.meta?.jumlah_per_status?.MENUNGGU ?? 0;
}

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend. */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>) {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const halaman = Number.parseInt(satu(sp.page) ?? '', 10);
  const q = satu(sp.q)?.trim().slice(0, 100);
  const sort = satu(sp.sort);
  const riwayat = satu(sp.riwayat);

  const filter: FilterPemantauan = {
    status: STATUS_PEMANTAUAN.find((s) => s === satu(sp.status)),
    kondisi: KONDISI.find((k) => k === satu(sp.kondisi)),
    q: q || undefined,
    sort: sort === 'terbaru' || sort === 'terlama' ? sort : undefined,
    page: Number.isInteger(halaman) && halaman > 1 ? halaman : undefined,
  };
  return { filter, riwayat: riwayat && /^\d{1,9}$/.test(riwayat) ? Number(riwayat) : undefined };
}
