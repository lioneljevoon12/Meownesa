import { AlertTriangle, ArrowLeft, Calendar, Clock, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Instagram } from '@/components/icons';
import { daftarArtikel, detailArtikel } from '@/features/artikel/api';
import { SalinTautan } from '@/features/artikel/components/salin-tautan';
import { GaleriArtikel } from '@/features/artikel/components/galeri-artikel';
import { SampulZoom } from '@/features/artikel/components/sampul-zoom';
import { menitBaca, ringkasanBersih, tanggalArtikel, warnaKategori } from '@/features/artikel/helpers';
import { Markdown } from '@/features/artikel/markdown';
import { infoPublik, INSTAGRAM_BAWAAN } from '@/features/info/api';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const a = await detailArtikel(slug).catch(() => undefined);
  if (a === undefined) return {};
  if (!a) return { title: 'Artikel tidak ditemukan' };
  const deskripsi = ringkasanBersih(a.ringkasan) ?? undefined;
  return {
    title: a.judul,
    description: deskripsi,
    openGraph: {
      type: 'article',
      title: a.judul,
      description: deskripsi,
      publishedTime: a.tanggal_diterbitkan ?? undefined,
      images: a.thumbnail_url ? [a.thumbnail_url] : undefined,
    },
    twitter: { card: a.thumbnail_url ? 'summary_large_image' : 'summary', title: a.judul, description: deskripsi },
  };
}

export default async function DetailArtikel({ params }: { params: Params }) {
  const { slug } = await params;
  const a = await detailArtikel(slug);
  if (!a) notFound();

  const [info, terkait] = await Promise.all([
    infoPublik().catch(() => null),
    daftarArtikel({ kategori: a.kategori ?? undefined }, 5)
      .then((h) => h.artikel.filter((x) => x.id_artikel !== a.id_artikel).slice(0, 3))
      .catch(() => []),
  ]);
  const rekomendasi = terkait.length
    ? terkait
    : await daftarArtikel({}, 4)
        .then((h) => h.artikel.filter((x) => x.id_artikel !== a.id_artikel).slice(0, 3))
        .catch(() => []);

  const instagram = info?.kontak.instagram_tautan || INSTAGRAM_BAWAAN;
  const formUrl = info?.pelaporan.form_url;
  const menit = menitBaca(a.isi);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="flex-shrink-0 hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <Link href="/artikel" className="flex-shrink-0 hover:text-magenta">
          Artikel &amp; Edukasi
        </Link>
        <span aria-hidden>/</span>
        <span className="max-w-xs truncate font-bold text-magenta sm:max-w-md">{a.judul}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <article className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10 lg:col-span-8">
          <header>
            {a.kategori && (
              <Link href={`/artikel?kategori=${encodeURIComponent(a.kategori)}`} className={`mb-3 inline-block rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider ${warnaKategori(a.kategori)}`}>
                {a.kategori}
              </Link>
            )}
            <h1 className="font-display text-2xl font-extrabold leading-tight text-ink sm:text-3xl lg:text-4xl">{a.judul}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-xs font-medium text-ink-muted">
              <div className="flex items-center gap-2">
                <Image src="/images/jagasatwa-logo.png" alt="" width={24} height={24} className="h-6 w-6 rounded-full border border-line bg-cream object-contain p-0.5 brightness-0" />
                <span className="font-bold text-ink">{a.nama_penulis || 'Tim Jaga Satwa UNESA'}</span>
              </div>
              {tanggalArtikel(a.tanggal_diterbitkan) && (
                <>
                  <span aria-hidden>•</span>
                  <time dateTime={a.tanggal_diterbitkan ?? undefined} className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden /> {tanggalArtikel(a.tanggal_diterbitkan)}
                  </time>
                </>
              )}
              <span aria-hidden>•</span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden /> {menit} menit baca
              </span>
            </div>
          </header>

          {a.thumbnail_url && <SampulZoom src={a.thumbnail_url} alt={`Sampul artikel: ${a.judul}`} />}

          <Markdown isi={a.isi} />

          {a.galeri.length > 0 && <GaleriArtikel foto={a.galeri} judul={a.judul} />}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-ink">Bagikan Artikel:</span>
              <SalinTautan />
            </div>
            <Link href="/artikel" className="flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              <span>Kembali ke Daftar Artikel</span>
            </Link>
          </div>
        </article>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:col-span-4">
          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
            <div className="flex items-center gap-3">
              <Image src="/images/jagasatwa-logo.png" alt="" width={120} height={40} className="h-10 w-auto object-contain brightness-0" />
              <div>
                <h2 className="font-display text-base font-bold leading-tight text-ink">Jaga Satwa UNESA</h2>
                <span className="text-[11px] font-semibold text-magenta">Komunitas Resmi Kampus</span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">
              Organisasi kepedulian satwa di Universitas Negeri Surabaya yang mengelola feeding, sterilisasi medis, vaksinasi, dan adopsi kucing kampus.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-magenta py-2 text-center text-xs font-bold text-white transition hover:bg-magenta-dark">
                <Instagram className="h-3.5 w-3.5" aria-hidden />
                <span>Ikuti Instagram Resmi</span>
              </a>
              {formUrl && (
                <a href={formUrl} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-coral py-2 text-center text-xs font-bold text-coral transition hover:bg-coral hover:text-white">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                  <span>Lapor Kondisi Kucing</span>
                </a>
              )}
            </div>
          </div>

          {rekomendasi.length > 0 && (
            <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 border-b border-line pb-2 font-display text-base font-bold text-ink">
                <Sparkles className="h-4 w-4 text-sun" aria-hidden />
                <span>Artikel Rekomendasi</span>
              </h2>
              <ul className="flex flex-col gap-4">
                {rekomendasi.map((r) => (
                  <li key={r.id_artikel}>
                    <Link href={`/artikel/${r.slug}`} className="group flex items-center gap-3">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-line bg-cream">
                        {r.thumbnail_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.thumbnail_url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                        )}
                      </div>
                      <div className="flex-1">
                        {r.kategori && <span className="block text-[10px] font-bold text-magenta">{r.kategori}</span>}
                        <h3 className="line-clamp-2 font-display text-xs font-bold leading-snug text-ink transition group-hover:text-magenta">{r.judul}</h3>
                        {tanggalArtikel(r.tanggal_diterbitkan) && <span className="text-[10px] text-ink-muted">{tanggalArtikel(r.tanggal_diterbitkan)}</span>}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
