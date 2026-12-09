import { BookOpen, BookX, Search, WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { artikelUnggulan, daftarArtikel, daftarKategori, detailArtikel } from '@/features/artikel/api';
import { HeadlineArtikel, KartuArtikel } from '@/features/artikel/components/kartu-artikel';
import { menitBaca } from '@/features/artikel/helpers';
import { Pagination } from '@/features/kucing/components/pagination';

export const metadata: Metadata = {
  title: 'Artikel, Edukasi & Kabar Anabul Kampus',
  description: 'Panduan kepedulian satwa, cerita kegiatan Jaga Satwa UNESA, kampanye perlindungan kalung kucing kampus, dan kabar anabul kampus.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function HalamanArtikel({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = satu(sp.q)?.trim().slice(0, 100) || undefined;
  const halaman = /^\d+$/.test(satu(sp.page) ?? '') ? satu(sp.page) : undefined;

  const kategori = await daftarKategori().catch(() => []);
  const kategoriDipilih = kategori.find((k) => k.kategori === satu(sp.kategori))?.kategori;
  const total = kategori.reduce((n, k) => n + k.jumlah, 0);

  const query = new URLSearchParams();
  if (kategoriDipilih) query.set('kategori', kategoriDipilih);
  if (q) query.set('q', q);

  const hasil = await daftarArtikel({ kategori: kategoriDipilih, q, page: halaman }).catch(() => null);

  // Berita utama hanya di halaman pertama tanpa penyaringan, dan tidak diulang di grid.
  const polos = !kategoriDipilih && !q && (!halaman || halaman === '1');
  const utama = polos ? await artikelUnggulan(1).then((a) => a[0] ?? null).catch(() => null) : null;
  const grid = hasil ? hasil.artikel.filter((a) => a.id_artikel !== utama?.id_artikel) : [];
  const utamaDetail = utama ? await detailArtikel(utama.slug).catch(() => null) : null;

  const hrefKategori = (k?: string) => {
    const p = new URLSearchParams();
    if (k) p.set('kategori', k);
    if (q) p.set('q', q);
    const s = p.toString();
    return s ? `/artikel?${s}` : '/artikel';
  };

  const pil = (aktif: boolean) =>
    `flex-shrink-0 rounded-full px-4 py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
      aktif ? 'bg-magenta text-white shadow-sm' : 'border border-line bg-white text-ink hover:bg-magenta-50'
    }`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <span className="font-bold text-magenta">Artikel &amp; Edukasi Satwa</span>
      </nav>

      <div className="relative mb-8 overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            <span>Pusat Edukasi &amp; Publikasi Komunitas Jaga Satwa UNESA</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold leading-tight text-ink sm:text-3xl lg:text-4xl">Artikel, Edukasi &amp; Kabar Anabul Kampus</h1>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
            Temukan panduan kepedulian satwa, cerita kegiatan Jaga Satwa UNESA, kampanye perlindungan kalung kucing kampus, informasi kegiatan, dan cerita anabul kampus.
          </p>
        </div>
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-48 w-48 rounded-full bg-sun/10 blur-2xl" aria-hidden />
      </div>

      {utama && (
        <section className="mb-8" aria-label="Berita utama">
          <HeadlineArtikel artikel={utama} menit={utamaDetail ? menitBaca(utamaDetail.isi) : undefined} />
        </section>
      )}

      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <nav aria-label="Kategori artikel" className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <Link href={hrefKategori()} aria-current={!kategoriDipilih ? 'page' : undefined} className={pil(!kategoriDipilih)}>
            Semua Artikel ({total})
          </Link>
          {kategori.map((k) => (
            <Link key={k.kategori} href={hrefKategori(k.kategori)} aria-current={kategoriDipilih === k.kategori ? 'page' : undefined} className={pil(kategoriDipilih === k.kategori)}>
              {k.kategori} ({k.jumlah})
            </Link>
          ))}
        </nav>

        <form action="/artikel" role="search" className="relative w-full flex-shrink-0 md:w-72">
          {kategoriDipilih && <input type="hidden" name="kategori" value={kategoriDipilih} />}
          <label htmlFor="cari-artikel" className="sr-only">
            Cari artikel
          </label>
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
            <Search className="h-4 w-4" aria-hidden />
          </span>
          <input
            id="cari-artikel"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            placeholder="Cari judul artikel atau topik..."
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-xs shadow-sm transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
          />
        </form>
      </div>

      {!hasil ? (
        <StatePanel
          icon={WifiOff}
          judul="Artikel belum bisa dimuat"
          aksi={
            <Link href={hrefKategori(kategoriDipilih)} className="inline-flex h-10 items-center rounded-full bg-magenta px-5 text-sm font-semibold text-white transition hover:bg-magenta-dark">
              Muat ulang
            </Link>
          }
        >
          Server tidak merespons. Coba lagi sebentar lagi.
        </StatePanel>
      ) : hasil.artikel.length === 0 ? (
        <div className="rounded-3xl border border-line bg-white py-16 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-ink-muted">
            <BookX className="h-7 w-7" aria-hidden />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">Tidak Ada Artikel Ditemukan</h2>
          <p className="mt-1 text-xs text-ink-muted">{q || kategoriDipilih ? 'Coba gunakan kata kunci pencarian lain atau pilih kategori Semua.' : 'Belum ada artikel yang diterbitkan.'}</p>
          {(q || kategoriDipilih) && (
            <Link href="/artikel" className="mt-4 inline-block rounded-full bg-magenta px-5 py-2 text-xs font-bold text-white transition hover:bg-magenta-dark">
              Tampilkan Semua Artikel
            </Link>
          )}
        </div>
      ) : (
        <>
          {grid.length > 0 && (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {grid.map((a) => (
                <li key={a.id_artikel}>
                  <KartuArtikel artikel={a} />
                </li>
              ))}
            </ul>
          )}
          <Pagination halaman={hasil.meta.halaman} halamanAkhir={hasil.meta.halaman_akhir} query={query} basePath="/artikel" />
        </>
      )}
    </div>
  );
}
