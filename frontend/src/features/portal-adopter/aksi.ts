/** Kirim kabar dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { post } from '@/lib/api';
import type { Kondisi } from '@/features/pasca-adopsi/types';
import type { HasilKirimLaporan } from './types';

export const kirimLaporan = (idSerahTerima: number, d: { status_kondisi: Kondisi; catatan: string }) =>
  post<HasilKirimLaporan>(`adopter/kucing-saya/${idSerahTerima}/laporan`, { status_kondisi: d.status_kondisi, catatan: d.catatan.trim() || null }, { sesi: true });
