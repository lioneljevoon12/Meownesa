import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Props {
  halaman: number;
  halamanAkhir: number;
  /** Query aktif tanpa `page`. */
  query: URLSearchParams;
  basePath: string;
}

function href(basePath: string, query: URLSearchParams, page: number) {
  const q = new URLSearchParams(query);
  if (page > 1) q.set('page', String(page));
  else q.delete('page');
  const s = q.toString();
  return s ? `${basePath}?${s}` : basePath;
}

/** Nomor halaman dengan elipsis: 1 … 4 5 6 … 30. */
function daftarHalaman(sekarang: number, akhir: number): (number | null)[] {
  const set = new Set([1, akhir, sekarang - 1, sekarang, sekarang + 1]);
  const urut = [...set].filter((n) => n >= 1 && n <= akhir).sort((a, b) => a - b);
  const hasil: (number | null)[] = [];
  urut.forEach((n, i) => {
    if (i > 0 && n - urut[i - 1] > 1) hasil.push(null);
    hasil.push(n);
  });
  return hasil;
}

const dasar = 'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta';

export function Pagination({ halaman, halamanAkhir, query, basePath }: Props) {
  if (halamanAkhir <= 1) return null;

  return (
    <nav aria-label="Halaman" className="mt-10 flex flex-wrap items-center justify-center gap-1">
      {halaman > 1 ? (
        <Link href={href(basePath, query, halaman - 1)} aria-label="Halaman sebelumnya" className={`${dasar} text-ink-light hover:bg-magenta-50`}>
          <ChevronLeft size={16} strokeWidth={1.5} aria-hidden />
        </Link>
      ) : (
        <span className={`${dasar} text-ink-muted/40`} aria-hidden>
          <ChevronLeft size={16} strokeWidth={1.5} />
        </span>
      )}

      {daftarHalaman(halaman, halamanAkhir).map((n, i) =>
        n === null ? (
          <span key={`e${i}`} className="px-1 text-ink-muted" aria-hidden>
            …
          </span>
        ) : n === halaman ? (
          <span key={n} aria-current="page" className={`${dasar} bg-magenta font-semibold text-white`}>
            {n}
          </span>
        ) : (
          <Link key={n} href={href(basePath, query, n)} className={`${dasar} text-ink-light hover:bg-magenta-50`}>
            {n}
          </Link>
        ),
      )}

      {halaman < halamanAkhir ? (
        <Link href={href(basePath, query, halaman + 1)} aria-label="Halaman berikutnya" className={`${dasar} text-ink-light hover:bg-magenta-50`}>
          <ChevronRight size={16} strokeWidth={1.5} aria-hidden />
        </Link>
      ) : (
        <span className={`${dasar} text-ink-muted/40`} aria-hidden>
          <ChevronRight size={16} strokeWidth={1.5} />
        </span>
      )}
    </nav>
  );
}
