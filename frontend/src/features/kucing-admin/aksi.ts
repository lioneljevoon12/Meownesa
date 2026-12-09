/** Aksi data kucing dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { api, hapus, post, put } from '@/lib/api';
import type { FotoKucing } from '@/features/kucing/types';
import type { HasilMassal, KucingAdminDetail } from './types';

export type BodyKucing = Record<string, string | number | boolean | null>;

export const buatKucing = (body: BodyKucing) => post<KucingAdminDetail>('admin/kucing', body, { sesi: true });
export const ubahKucing = (id: number, body: BodyKucing) => put<KucingAdminDetail>(`admin/kucing/${id}`, body, { sesi: true });
export const hapusKucing = (id: number) => hapus<{ id_kucing: number }>(`admin/kucing/${id}`, undefined, { sesi: true });

export const tandaiStatus = (id: number, status: string, tanggal: string, alasan: string) =>
  post<KucingAdminDetail>(`admin/kucing/${id}/tandai-status`, { status, tanggal, ...(alasan ? { alasan } : {}) }, { sesi: true });
export const tandaiMassal = (ids: number[], status: 'Almarhum' | 'Hilang', tanggal: string, alasan: string) =>
  post<HasilMassal>('admin/kucing/tandai-massal', { ids, status, tanggal, ...(alasan ? { alasan } : {}) }, { sesi: true });

/** client_uuid membuat unggahan yang diulang (sinyal putus-nyambung) tidak menjadi foto ganda. */
export function unggahFoto(id: number, berkas: File) {
  const form = new FormData();
  form.set('foto', berkas);
  form.set('client_uuid', crypto.randomUUID());
  return api<FotoKucing>(`admin/kucing/${id}/foto`, { method: 'POST', form, sesi: true });
}
export const jadikanUtama = (id: number, foto: number) =>
  put<{ galeri: FotoKucing[] }>(`admin/kucing/${id}/foto/${foto}/utama`, undefined, { sesi: true });
export const hapusFoto = (id: number, foto: number) => hapus<{ galeri: FotoKucing[] }>(`admin/kucing/${id}/foto/${foto}`, undefined, { sesi: true });
