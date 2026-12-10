/** Kirim kabar dari peramban, lewat proxy ber-cookie (/sesi/api). Multipart agar foto bisa ikut. */
import { api } from '@/lib/api';
import type { Kondisi } from '@/features/pasca-adopsi/types';
import type { HasilKirimLaporan } from './types';

export function kirimLaporan(idSerahTerima: number, d: { status_kondisi: Kondisi; catatan: string; foto: File[] }) {
  const form = new FormData();
  form.set('status_kondisi', d.status_kondisi);
  if (d.catatan.trim()) form.set('catatan', d.catatan.trim());
  for (const f of d.foto) form.append('foto[]', f);
  return api<HasilKirimLaporan>(`adopter/kucing-saya/${idSerahTerima}/laporan`, { method: 'POST', form, sesi: true });
}

/** Path API satu foto kabar milik adopter yang sedang masuk. */
export const pathFotoAdopter = (idSerahTerima: number, idLaporan: number, idFoto: number) =>
  `adopter/kucing-saya/${idSerahTerima}/laporan/${idLaporan}/foto/${idFoto}`;
