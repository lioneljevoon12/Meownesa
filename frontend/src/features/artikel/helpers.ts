import { tanggalPanjang } from '@/lib/format';

export const tanggalArtikel = (iso: string | null) => (iso ? tanggalPanjang(iso) : null);

/** Ringkasan dari backend adalah potongan isi mentah; buang sintaks Markdown agar terbaca sebagai kalimat biasa. */
export function ringkasanBersih(teks: string | null): string | null {
  if (!teks) return null;
  const bersih = teks
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(^|\s)#{1,6}\s+/g, '$1')
    .replace(/(^|\s)>\s?/g, '$1')
    .replace(/[*`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return bersih || null;
}

/** Perkiraan waktu baca: 200 kata per menit, minimal 1 menit. */
export function menitBaca(isi: string): number {
  const kata = isi.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(kata / 200));
}

const WARNA: Record<string, string> = {
  'Edukasi & Kampanye': 'bg-magenta text-white',
  'Kesehatan Veteriner': 'bg-emerald-600 text-white',
  'Panduan Adopsi': 'bg-sun text-ink',
  'Informasi Kegiatan': 'bg-coral text-white',
  'Cerita Kucing': 'bg-purple-600 text-white',
};

export const warnaKategori = (kategori: string | null) => (kategori && WARNA[kategori]) || 'bg-magenta text-white';
