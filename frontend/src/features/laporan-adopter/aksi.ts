/** Aksi tinjau laporan dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { post } from '@/lib/api';
import type { Laporan } from './types';

export const catatLaporan = (id: number, catatanAdmin: string) =>
  post<Laporan & { id_pasca_adopsi: number }>(`admin/laporan-adopter/${id}/catat`, { catatan_admin: catatanAdmin.trim() || null }, { sesi: true });

export const tolakLaporan = (id: number, alasan: string) => post<Laporan>(`admin/laporan-adopter/${id}/tolak`, { alasan }, { sesi: true });
