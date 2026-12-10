import { BookOpen } from 'lucide-react';
import Link from 'next/link';
import { get } from '@/lib/api';
import { ringkasanBersih } from '@/features/artikel/helpers';

interface ArtikelRingkas {
  id_artikel: number;
  judul: string;
  slug: string;
  kategori: string | null;
  ringkasan: string | null;
  thumbnail_url: string | null;
  is_featured: boolean;
  tanggal_diterbitkan: string | null;
}

export async function artikelUnggulan(limit = 3) {
  return (await get<ArtikelRingkas[]>('artikel/featured', { limit }, { revalidate: 60, tags: ['artikel'] })).data;
}

const tanggal = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(iso)) : null;

/** Pratinjau artikel di beranda. Dihilangkan bila backend belum punya artikel terbit. */
export function ArtikelBeranda({ artikel }: { artikel: ArtikelRingkas[] }) {
  if (artikel.length === 0) return null;

  return (
    <section id="artikel" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-magenta">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            <span>Edukasi &amp; Kabar Satwa</span>
          </span>
          <h2 className="mt-0.5 font-display text-3xl font-extrabold text-ink sm:text-4xl">Artikel Terbaru Jaga Satwa</h2>
        </div>
        <Link href="/artikel" className="flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
          Lihat Semua Artikel →
        </Link>
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {artikel.map((a) => (
          <li key={a.id_artikel} className="flex">
            <Link
              href={`/artikel/${a.slug}`}
              className={`group relative flex w-full flex-col overflow-hidden rounded-3xl border bg-white shadow-card transition hover:shadow-lg ${
                a.is_featured ? 'border-sun ring-2 ring-sun/30' : 'border-line'
              }`}
            >
              <div className="relative h-48 overflow-hidden bg-cream">
                {a.thumbnail_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                )}
                {a.kategori && (
                  <span className="absolute left-3 top-3 rounded-full bg-magenta px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">{a.kategori}</span>
                )}
                {a.is_featured && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-sun px-2.5 py-1 text-[10px] font-extrabold text-ink shadow">⭐ HEADLINE UTAMA</span>
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  {tanggal(a.tanggal_diterbitkan) && <span className="text-[11px] text-ink-muted">{tanggal(a.tanggal_diterbitkan)}</span>}
                  <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-ink transition group-hover:text-magenta">{a.judul}</h3>
                  {ringkasanBersih(a.ringkasan) && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-ink-muted">{ringkasanBersih(a.ringkasan)}</p>}
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-magenta">Baca Selengkapnya →</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
