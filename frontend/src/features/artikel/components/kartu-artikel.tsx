import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import Link from 'next/link';
import { ringkasanBersih, tanggalArtikel, warnaKategori } from '../helpers';
import type { ArtikelRingkas } from '../types';

function Gambar({ a, className }: { a: ArtikelRingkas; className: string }) {
  if (!a.thumbnail_url) {
    return (
      <div className={`flex items-center justify-center bg-cream-dark text-ink-muted ${className}`} role="img" aria-label="Artikel ini belum punya gambar sampul">
        <BookOpen size={36} strokeWidth={1.5} aria-hidden />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={a.thumbnail_url} alt="" loading="lazy" decoding="async" className={`bg-cream-dark object-cover ${className}`} />;
}

/** Kartu artikel di daftar (prototipe blog.html). */
export function KartuArtikel({ artikel: a }: { artikel: ArtikelRingkas }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-all duration-300 hover:shadow-highlight">
      <div className="relative h-48 overflow-hidden bg-cream">
        <Gambar a={a} className="h-full w-full transition duration-500 group-hover:scale-105" />
        {a.kategori && <span className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider shadow ${warnaKategori(a.kategori)}`}>{a.kategori}</span>}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          {tanggalArtikel(a.tanggal_diterbitkan) && <div className="mb-2 text-xs font-medium text-ink-muted">{tanggalArtikel(a.tanggal_diterbitkan)}</div>}
          <h3 className="font-display text-base font-bold leading-snug text-ink transition group-hover:text-magenta sm:text-lg">
            {/* Tautan membentang ke seluruh kartu lewat ::after. */}
            <Link href={`/artikel/${a.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-magenta focus-visible:after:ring-inset focus-visible:after:rounded-3xl">
              {a.judul}
            </Link>
          </h3>
          {ringkasanBersih(a.ringkasan) && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">{ringkasanBersih(a.ringkasan)}</p>}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <span className="text-[11px] font-bold text-ink-muted">Tim Jaga Satwa UNESA</span>
          <span className="flex items-center gap-1 text-xs font-bold text-magenta transition-transform group-hover:translate-x-1">
            <span>Baca Selengkapnya</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Berita utama horizontal di atas daftar (prototipe: "Featured Headline Story"). */
export function HeadlineArtikel({ artikel: a, menit }: { artikel: ArtikelRingkas; menit?: number }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border-2 border-magenta/20 bg-white shadow-card transition-all duration-300 hover:shadow-highlight md:flex-row">
      <div className="relative h-48 flex-shrink-0 overflow-hidden bg-cream sm:h-56 md:h-auto md:w-72 lg:w-80">
        <Gambar a={a} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-coral px-2.5 py-1 text-[10px] font-extrabold text-white shadow">HEADLINE UTAMA</span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6 lg:p-7">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-ink-muted">
            {a.kategori && <span className="font-bold text-magenta">{a.kategori}</span>}
            {menit && (
              <>
                <span aria-hidden>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> {menit} Menit Baca
                </span>
              </>
            )}
            {tanggalArtikel(a.tanggal_diterbitkan) && (
              <>
                <span aria-hidden>•</span>
                <span>{tanggalArtikel(a.tanggal_diterbitkan)}</span>
              </>
            )}
          </div>
          <h2 className="font-display text-xl font-extrabold leading-snug text-ink transition group-hover:text-magenta sm:text-2xl">
            <Link href={`/artikel/${a.slug}`}>{a.judul}</Link>
          </h2>
          {ringkasanBersih(a.ringkasan) && <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted sm:line-clamp-3 sm:text-sm">{ringkasanBersih(a.ringkasan)}</p>}
        </div>

        <div className="flex items-center justify-between border-t border-line pt-3">
          <div>
            <span className="block text-xs font-bold leading-none text-ink">Tim Relawan Jaga Satwa</span>
            <span className="text-[10px] text-ink-muted">Publikasi Resmi UNESA</span>
          </div>
          <Link href={`/artikel/${a.slug}`} className="flex items-center gap-1.5 rounded-xl bg-magenta px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark">
            <span>Baca Artikel</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
