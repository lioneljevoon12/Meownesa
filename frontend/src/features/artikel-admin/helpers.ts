import type { StatusArtikel } from './types';

export const NAMA_STATUS: Record<StatusArtikel, string> = { DRAFT: 'Draft', PUBLISHED: 'Published', ARCHIVED: 'Diarsipkan' };

export const KELAS_STATUS: Record<StatusArtikel, string> = {
  DRAFT: 'border-coral/30 bg-coral-light text-coral',
  PUBLISHED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  ARCHIVED: 'border-line bg-cream text-ink-light',
};

export type FormatMd = 'h2' | 'h3' | 'tebal' | 'miring' | 'bullet' | 'angka' | 'kutipan' | 'tautan' | 'garis';

export interface HasilFormat {
  teks: string;
  mulai: number;
  akhir: number;
}

const awalBaris = (teks: string, i: number) => teks.lastIndexOf('\n', i - 1) + 1;

/**
 * Menyisipkan sintaks Markdown (yang dikenali penyaji publik) pada pilihan di textarea.
 * Format baris (judul, daftar, kutipan) diterapkan ke setiap baris yang terpilih; format inline membungkus pilihan.
 */
export function terapkanFormat(teks: string, mulai: number, akhir: number, jenis: FormatMd): HasilFormat {
  const pilihan = teks.slice(mulai, akhir);

  if (jenis === 'tebal' || jenis === 'miring') {
    const tanda = jenis === 'tebal' ? '**' : '*';
    const isi = pilihan || (jenis === 'tebal' ? 'teks tebal' : 'teks miring');
    return { teks: teks.slice(0, mulai) + tanda + isi + tanda + teks.slice(akhir), mulai: mulai + tanda.length, akhir: mulai + tanda.length + isi.length };
  }

  if (jenis === 'tautan') {
    const label = pilihan || 'teks tautan';
    const sisip = `[${label}](https://)`;
    const mulaiUrl = mulai + label.length + 3;
    return { teks: teks.slice(0, mulai) + sisip + teks.slice(akhir), mulai: mulaiUrl, akhir: mulaiUrl + 8 };
  }

  if (jenis === 'garis') {
    const sisip = `${mulai > 0 && teks[mulai - 1] !== '\n' ? '\n\n' : mulai > 0 ? '\n' : ''}---\n\n`;
    return { teks: teks.slice(0, mulai) + sisip + teks.slice(akhir), mulai: mulai + sisip.length, akhir: mulai + sisip.length };
  }

  const dari = awalBaris(teks, mulai);
  let sampai = teks.indexOf('\n', akhir > mulai ? akhir - 1 : akhir);
  if (sampai === -1) sampai = teks.length;
  const baris = teks.slice(dari, sampai).split('\n');
  const awalan = (n: number) => ({ h2: '## ', h3: '### ', bullet: '- ', angka: `${n + 1}. `, kutipan: '> ' })[jenis];
  const baru = baris.map((b, n) => {
    const bersih = b.replace(/^(#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s?)/, '');
    return awalan(n) + (bersih || (n === 0 && baris.length === 1 ? 'teks' : ''));
  });
  const gabung = baru.join('\n');
  return { teks: teks.slice(0, dari) + gabung + teks.slice(sampai), mulai: dari, akhir: dari + gabung.length };
}
