import { dataAdmin } from '@/lib/api-admin';
import { PER_HALAMAN, type BarisAudit, type FilterAudit, type MetaAudit, type OpsiAudit } from './types';

export async function daftarAudit(filter: FilterAudit) {
  const res = await dataAdmin<BarisAudit[], MetaAudit>('superadmin/audit-logs', { ...filter, per_page: PER_HALAMAN });
  return { daftar: res.data, meta: res.meta as MetaAudit };
}

export async function opsiAudit() {
  const res = await dataAdmin<OpsiAudit>('superadmin/audit-logs/opsi');
  return res.data;
}

const TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

/** Saring nilai dari URL: yang tidak dikenal dibuang, bukan diteruskan ke backend (yang akan menjawab 422). */
export function filterDariUrl(sp: Record<string, string | string[] | undefined>): FilterAudit {
  const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const bilangan = (v: string | undefined) => {
    const n = Number.parseInt(v ?? '', 10);
    return Number.isInteger(n) && n > 0 ? n : undefined;
  };
  const tanggal = (v: string | undefined) => (v && TANGGAL.test(v) && !Number.isNaN(Date.parse(v)) ? v : undefined);
  const teks = (v: string | undefined, maks: number) => v?.trim().slice(0, maks) || undefined;

  const dari = tanggal(satu(sp.dari));
  let sampai = tanggal(satu(sp.sampai));
  if (dari && sampai && sampai < dari) sampai = undefined;
  const halaman = bilangan(satu(sp.page));

  return {
    nama_tabel: teks(satu(sp.nama_tabel), 50),
    aktivitas: teks(satu(sp.aktivitas), 100),
    id_user: bilangan(satu(sp.id_user)),
    dari,
    sampai,
    sort: satu(sp.sort) === 'terlama' ? 'terlama' : undefined,
    page: halaman && halaman > 1 ? halaman : undefined,
  };
}
