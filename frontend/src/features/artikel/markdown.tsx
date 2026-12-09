import type { ReactNode } from 'react';

/**
 * Penyaji Markdown ringan untuk isi artikel. Aman karena tidak pernah memakai HTML mentah:
 * semua teks keluar sebagai node React (otomatis di-escape), tautan dibatasi ke http, https, mailto,
 * dan alamat internal, serta gambar tidak dirender (hanya teks alternatifnya).
 *
 * Didukung: judul (#), paragraf, **tebal**, *miring* (bintang saja, agar snake_case tidak rusak), `kode`, [tautan](url), daftar (- / 1.), kutipan (>), garis (---).
 * Baris baru di dalam paragraf dipertahankan agar teks polos tanpa Markdown tetap terbaca.
 */

const INLINE = /(\*\*[^*]+?\*\*|`[^`]+?`|\*[^*\s](?:[^*]*[^*\s])?\*|!?\[[^\]]*\]\([^)\s]+\))/g;

function amanUrl(href: string): string | null {
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  try {
    const u = new URL(href);
    return ['http:', 'https:', 'mailto:'].includes(u.protocol) ? u.toString() : null;
  } catch {
    return null;
  }
}

function inline(teks: string, kunci = 'i'): ReactNode[] {
  return teks.split(INLINE).map((bagian, i) => {
    const k = `${kunci}-${i}`;
    if (!bagian) return null;

    if (bagian.startsWith('**') && bagian.endsWith('**') && bagian.length > 4) return <strong key={k} className="font-bold text-ink">{inline(bagian.slice(2, -2), k)}</strong>;
    if (bagian.startsWith('`') && bagian.endsWith('`') && bagian.length > 2) return <code key={k} className="rounded bg-cream-dark px-1.5 py-0.5 font-mono text-[0.85em] text-magenta-dark">{bagian.slice(1, -1)}</code>;
    if (bagian.startsWith('*') && bagian.endsWith('*') && bagian.length > 2) return <em key={k}>{inline(bagian.slice(1, -1), k)}</em>;

    const gambar = bagian.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (gambar) return gambar[1] ? <span key={k}>{gambar[1]}</span> : null;

    const tautan = bagian.match(/^\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (tautan) {
      const url = amanUrl(tautan[2]);
      if (!url) return <span key={k}>{tautan[1]}</span>;
      const luar = !url.startsWith('/');
      return (
        <a key={k} href={url} {...(luar ? { target: '_blank', rel: 'noopener noreferrer nofollow ugc' } : {})} className="font-semibold text-magenta underline decoration-magenta/40 underline-offset-2 hover:decoration-magenta">
          {tautan[1] || url}
        </a>
      );
    }

    return bagian;
  });
}

type Blok =
  | { jenis: 'judul'; level: number; teks: string }
  | { jenis: 'paragraf'; teks: string }
  | { jenis: 'daftar'; urut: boolean; item: string[] }
  | { jenis: 'kutipan'; teks: string }
  | { jenis: 'garis' };

function pecahBlok(isi: string): Blok[] {
  const baris = isi.replace(/\r\n?/g, '\n').split('\n');
  const hasil: Blok[] = [];
  let i = 0;

  while (i < baris.length) {
    const b = baris[i];
    if (!b.trim()) {
      i++;
      continue;
    }

    const judul = b.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (judul) {
      hasil.push({ jenis: 'judul', level: judul[1].length, teks: judul[2] });
      i++;
      continue;
    }

    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(b)) {
      hasil.push({ jenis: 'garis' });
      i++;
      continue;
    }

    if (/^\s*>/.test(b)) {
      const isiKutipan: string[] = [];
      while (i < baris.length && /^\s*>/.test(baris[i])) isiKutipan.push(baris[i++].replace(/^\s*>\s?/, ''));
      hasil.push({ jenis: 'kutipan', teks: isiKutipan.join('\n') });
      continue;
    }

    const bulet = /^\s*[-*+]\s+/;
    const angka = /^\s*\d+[.)]\s+/;
    if (bulet.test(b) || angka.test(b)) {
      const urut = angka.test(b);
      const pola = urut ? angka : bulet;
      const item: string[] = [];
      while (i < baris.length && pola.test(baris[i])) item.push(baris[i++].replace(pola, ''));
      hasil.push({ jenis: 'daftar', urut, item });
      continue;
    }

    const teks: string[] = [];
    while (i < baris.length && baris[i].trim() && !/^(#{1,6}\s|\s*>|\s*[-*+]\s+|\s*\d+[.)]\s+)/.test(baris[i])) teks.push(baris[i++].trim());
    hasil.push({ jenis: 'paragraf', teks: teks.join('\n') });
  }

  return hasil;
}

export function Markdown({ isi }: { isi: string }) {
  const blok = pecahBlok(isi);

  return (
    <div className="flex flex-col gap-5 text-sm leading-relaxed text-ink-light sm:text-base">
      {blok.map((b, n) => {
        const k = `b${n}`;
        switch (b.jenis) {
          case 'judul':
            // Judul artikel sudah <h1>; judul di dalam isi mulai dari <h2>.
            return b.level <= 2 ? (
              <h2 key={k} className="mt-2 font-display text-xl font-bold text-ink sm:text-2xl">{inline(b.teks, k)}</h2>
            ) : (
              <h3 key={k} className="mt-1 font-display text-lg font-bold text-ink sm:text-xl">{inline(b.teks, k)}</h3>
            );
          case 'paragraf':
            return <p key={k} className="whitespace-pre-line">{inline(b.teks, k)}</p>;
          case 'kutipan':
            return (
              <blockquote key={k} className="whitespace-pre-line rounded-r-2xl border-l-4 border-magenta bg-magenta-50 p-4 text-sm text-ink">
                {inline(b.teks, k)}
              </blockquote>
            );
          case 'daftar': {
            const Tag = b.urut ? 'ol' : 'ul';
            return (
              <Tag key={k} className={`space-y-2 pl-5 text-sm sm:text-base ${b.urut ? 'list-decimal' : 'list-disc'} marker:text-magenta`}>
                {b.item.map((t, j) => (
                  <li key={j}>{inline(t, `${k}-${j}`)}</li>
                ))}
              </Tag>
            );
          }
          case 'garis':
            return <hr key={k} className="border-line" />;
        }
      })}
    </div>
  );
}
