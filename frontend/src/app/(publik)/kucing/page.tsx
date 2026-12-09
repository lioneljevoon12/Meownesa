import { HelpCircle, LayoutGrid, Map, WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { StatePanel } from '@/components/state-panel';
import { daftarKampus, daftarKucing, daftarLokasi } from '@/features/kucing/api';
import { FilterBar } from '@/features/kucing/components/filter-bar';
import { KartuKatalog } from '@/features/kucing/components/kartu-katalog';
import { Pagination } from '@/features/kucing/components/pagination';
import type { FilterKucing } from '@/features/kucing/types';
import { persebaran } from '@/features/peta/api';
import { PetaKampus } from '@/features/peta/components/peta-kampus';
import { angka } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Informasi & Sebaran Kucing Kampus',
  description: 'Database populasi kucing binaan Jaga Satwa UNESA di Kampus Ketintang dan Lidah Wetan, lengkap dengan peta sebaran.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const KUNCI: (keyof FilterKucing)[] = ['q', 'id_kampus', 'id_lokasi', 'status', 'jenis_kelamin', 'kelompok_usia', 'status_steril', 'sort', 'page'];

const pilihSatu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function HalamanKucing({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const tampilPeta = pilihSatu(sp.view) === 'map';

  const tab = (aktif: boolean) =>
    `flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
      aktif ? 'bg-magenta text-white shadow-sm' : 'text-ink-muted hover:text-magenta'
    }`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <nav aria-label="Jejak halaman" className="mb-2 flex items-center gap-2 text-xs font-medium text-ink-muted">
          <Link href="/" className="hover:text-magenta">
            Beranda
          </Link>
          <span aria-hidden>/</span>
          <span className="font-bold text-magenta">Informasi &amp; Peta Kucing Kampus</span>
        </nav>

        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8 md:flex-row md:items-end">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
              <Image src="/images/jagasatwa-logo.png" alt="" width={80} height={16} className="h-4 w-auto object-contain brightness-0" />
              <span>Database Populasi Resmi Jaga Satwa UNESA</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">Informasi &amp; Sebaran Kucing Kampus UNESA</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
              Eksplorasi profil lengkap kucing binaan di <strong>Kampus Ketintang &amp; Lidah Wetan</strong>. Lihat data profil, galeri foto, rekam medis, atau jelajahi sebaran titik spot kucing
              langsung di peta interaktif terpadu.
            </p>
          </div>

          <div className="flex flex-shrink-0 items-center rounded-2xl border border-line bg-cream p-1.5" role="group" aria-label="Tampilan">
            <Link href="/kucing" aria-current={!tampilPeta ? 'page' : undefined} className={tab(!tampilPeta)}>
              <LayoutGrid className="h-4 w-4" aria-hidden />
              <span>Tampilan Informasi</span>
            </Link>
            <Link href="/kucing?view=map" aria-current={tampilPeta ? 'page' : undefined} className={tab(tampilPeta)}>
              <Map className="h-4 w-4" aria-hidden />
              <span>Peta Persebaran Kampus</span>
            </Link>
          </div>
        </div>
      </div>

      {tampilPeta ? <TampilanPeta /> : <TampilanKatalog sp={sp} />}
    </div>
  );
}

async function TampilanPeta() {
  const data = await persebaran().catch(() => null);
  if (!data) {
    return (
      <StatePanel icon={WifiOff} judul="Peta belum bisa dimuat">
        Server tidak merespons. Muat ulang halaman ini sebentar lagi.
      </StatePanel>
    );
  }
  if (data.titik.length === 0) {
    return (
      <StatePanel icon={Map} judul="Belum ada titik lokasi">
        Koordinat lokasi belum diisi oleh pengelola.
      </StatePanel>
    );
  }
  return <PetaKampus titik={data.titik} kampus={data.kampus} tanpaKoordinat={data.meta.tanpa_koordinat} />;
}

async function TampilanKatalog({ sp }: { sp: Awaited<SearchParams> }) {
  const filter: FilterKucing = {};
  const query = new URLSearchParams();
  for (const k of KUNCI) {
    const v = pilihSatu(sp[k]);
    if (v) {
      filter[k] = v;
      if (k !== 'page') query.set(k, v);
    }
  }

  const [hasil, kampus, lokasi] = await Promise.all([daftarKucing(filter).catch(() => null), daftarKampus().catch(() => []), daftarLokasi().catch(() => [])]);

  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<div className="h-[196px] rounded-2xl border border-line bg-white shadow-card" />}>
        <FilterBar kampus={kampus} lokasi={lokasi} />
      </Suspense>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink">Daftar Kucing Terdata</h2>
          {hasil && <span className="text-xs font-bold tabular-nums text-magenta">Menampilkan {angka(hasil.meta.total)} Kucing</span>}
        </div>

        {!hasil ? (
          <StatePanel
            icon={WifiOff}
            judul="Daftar belum bisa dimuat"
            aksi={
              <Link href={query.size ? `/kucing?${query}` : '/kucing'} className="inline-flex h-10 items-center rounded-full bg-magenta px-5 text-sm font-semibold text-white transition hover:bg-magenta-dark">
                Muat ulang
              </Link>
            }
          >
            Server tidak merespons. Coba lagi sebentar lagi.
          </StatePanel>
        ) : hasil.kucing.length === 0 ? (
          <div className="my-6 rounded-3xl border border-line bg-white p-12 text-center shadow-card">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-magenta/10 text-magenta">
              <HelpCircle className="h-8 w-8" aria-hidden />
            </div>
            <h3 className="font-display text-xl font-bold text-ink">Tidak Ada Kucing yang Sesuai Filter</h3>
            <p className="mx-auto mt-1 max-w-sm text-xs text-ink-muted">Silakan coba sesuaikan kata kunci pencarian atau reset filter Anda.</p>
            <Link href="/kucing" className="mt-4 inline-block rounded-full bg-magenta px-5 py-2 text-xs font-bold text-white transition hover:bg-magenta-dark">
              Reset Filter
            </Link>
          </div>
        ) : (
          <>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {hasil.kucing.map((k) => (
                <li key={k.id_kucing} className="flex">
                  <div className="flex w-full flex-col [&>article]:flex-1">
                    <KartuKatalog kucing={k} />
                  </div>
                </li>
              ))}
            </ul>
            <Pagination halaman={hasil.meta.halaman} halamanAkhir={hasil.meta.halaman_akhir} query={query} basePath="/kucing" />
          </>
        )}
      </section>
    </div>
  );
}
