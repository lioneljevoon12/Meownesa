/** Ekspor CSV dan impor feeding dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { api } from '@/lib/api';
import { ambilBerkas } from '@/features/adopsi-admin/aksi';
import type { HasilImpor, JenisEkspor } from './types';

export interface OpsiEkspor {
  dari?: string;
  sampai?: string;
  pemisah: 'titik_koma' | 'koma';
}

/** Unduh CSV: diambil sebagai blob (butuh token sesi) lalu disimpan lewat tautan sementara. */
export async function unduhCsv(jenis: JenisEkspor, o: OpsiEkspor): Promise<string> {
  const q = new URLSearchParams({ pemisah: o.pemisah });
  if (jenis !== 'kucing') {
    if (o.dari) q.set('dari', o.dari);
    if (o.sampai) q.set('sampai', o.sampai);
  }
  const { blob, nama } = await ambilBerkas(`admin/ekspor/${jenis}?${q}`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nama ?? `${jenis}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return a.download;
}

export async function imporFeeding(berkas: File, simulasi: boolean): Promise<HasilImpor> {
  const form = new FormData();
  form.set('berkas', berkas);
  form.set('simulasi', simulasi ? '1' : '0');
  return (await api<HasilImpor>('admin/impor/feeding', { method: 'POST', form, sesi: true })).data;
}
