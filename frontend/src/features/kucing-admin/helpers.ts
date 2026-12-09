import { MAKS_UKURAN_FOTO, TIPE_FOTO } from './types';

/** Tanggal hari ini menurut WIB, "YYYY-MM-DD" (bawaan isian tanggal kejadian). */
export const hariIniWib = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

/** Batas bawah tanggal lahir: 30 tahun lalu (aturan backend). */
export function batasLahirTertua() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 30);
  d.setDate(d.getDate() + 1);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d);
}

export const ukuranFoto = (byte: number) => `${(byte / 1024 / 1024).toFixed(1)} MB`;

/** Pemeriksaan awal di peramban agar berkas yang pasti ditolak tidak dikirim; backend tetap memeriksa isi berkasnya. */
export function periksaFoto(berkas: File): string | null {
  if (!TIPE_FOTO.includes(berkas.type)) return `${berkas.name}: format harus JPG, PNG, atau WebP.`;
  if (berkas.size > MAKS_UKURAN_FOTO) return `${berkas.name}: ${ukuranFoto(berkas.size)}, melebihi batas 5 MB.`;
  return null;
}
