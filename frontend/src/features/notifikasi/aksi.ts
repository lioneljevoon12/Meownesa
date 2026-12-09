/** Aksi notifikasi dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { post, put } from '@/lib/api';
import type { Notifikasi } from './types';

export const kirimEmail = (id: number) => post<Notifikasi>('admin/notifikasi/kirim', { id_notifikasi: id }, { sesi: true });
export const kirimSemuaEmail = () => post<{ diproses: number; terkirim: number; gagal: number }>('admin/notifikasi/kirim', {}, { sesi: true });
export const picuPengingat = () => post<{ pengingat_dibuat: number }>('admin/notifikasi/pengingat', {}, { sesi: true });
export const tandaiWhatsApp = (id: number, status: 'TERKIRIM' | 'GAGAL', catatan?: string) =>
  put<Notifikasi>(`admin/notifikasi/${id}/status`, { status, ...(catatan ? { catatan } : {}) }, { sesi: true });
