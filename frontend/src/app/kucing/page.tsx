import { SearchX, WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { StatePanel } from '@/components/state-panel';
import { daftarKampus, daftarKucing, daftarLokasi } from '@/features/kucing/api';
import { CatCard } from '@/features/kucing/components/cat-card';
import { FilterBar } from '@/features/kucing/components/filter-bar';
import { Pagination } from '@/features/kucing/components/pagination';
import type { FilterKucing } from '@/features/kucing/types';
import { angka } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Kucing kampus',
  description: 'Daftar kucing di kampus UNESA: yang siap diadopsi dan yang terdata di kampus.',
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const KUNCI: (keyof FilterKucing)[] = ['q', 'id_kampus', 'id_lokasi', 'status', 'jenis_kelamin', 'kelompok_usia', 'status_steril', 'sort', 'page'];

function pilihSatu(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

export default async function HalamanKucing({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filter: FilterKucing = {};
  const query = new URLSearchParams();
  for (const k of KUNCI) {
    const v = pilihSatu(sp[k]);
    if (v) {
      filter[k] = v;
      if (k !== 'page') query.set(k, v);
    }
  }

  const [hasil, kampus, lokasi] = await Promise.all([
    daftarKucing(filter).catch(() => null),
    daftarKampus().catch(() => []),
    daftarLokasi().catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Kucing kampus</h1>
        <p className="mt-2 text-ink-light">
          {hasil ? (
            <>
              <span className="tabular-nums">{angka(hasil.meta.total)}</span> kucing{query.size > 0 && ' sesuai filter'}
            </>
          ) : (
            'Daftar kucing yang terdata di UNESA'
          )}
        </p>
      </header>

      <div className="mt-8">
        <Suspense fallback={<div className="h-[188px] rounded-2xl border border-line bg-white" />}>
          <FilterBar kampus={kampus} lokasi={lokasi} />
        </Suspense>
      </div>

      <div className="mt-8">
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
          <StatePanel
            icon={SearchX}
            judul="Tidak ada kucing yang cocok"
            aksi={
              <Link href="/kucing" className="inline-flex h-10 items-center rounded-full border border-line-dark px-5 text-sm font-semibold text-ink transition hover:bg-magenta-50">
                Hapus filter
              </Link>
            }
          >
            Longgarkan filter atau ubah kata kunci.
          </StatePanel>
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {hasil.kucing.map((k) => (
                <li key={k.id_kucing} className="flex">
                  <div className="flex w-full flex-col [&>a]:flex-1">
                    <CatCard kucing={k} />
                  </div>
                </li>
              ))}
            </ul>
            <Pagination halaman={hasil.meta.halaman} halamanAkhir={hasil.meta.halaman_akhir} query={query} basePath="/kucing" />
          </>
        )}
      </div>
    </div>
  );
}
