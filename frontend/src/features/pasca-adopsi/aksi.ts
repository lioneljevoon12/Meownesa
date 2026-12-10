/** Aksi pemantauan dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { hapus, post, put } from '@/lib/api';
import type { CatatanKondisi, Kondisi } from './types';

export interface IsianKondisi {
  tanggal_update: string;
  status_kondisi: Kondisi;
  catatan: string;
}

export const catatKondisi = (idSerahTerima: number, d: IsianKondisi) =>
  post<CatatanKondisi>('admin/pasca-adopsi', { id_serah_terima: idSerahTerima, ...d, catatan: d.catatan.trim() || null }, { sesi: true });

export const ubahKondisi = (id: number, d: IsianKondisi) =>
  put<CatatanKondisi>(`admin/pasca-adopsi/${id}`, { ...d, catatan: d.catatan.trim() || null }, { sesi: true });

export const hapusKondisi = (id: number) => hapus(`admin/pasca-adopsi/${id}`, undefined, { sesi: true });
