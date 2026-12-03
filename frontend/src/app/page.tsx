import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { daftarKucing } from '@/features/kucing/api';
import { CatCard } from '@/features/kucing/components/cat-card';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { infoPublik } from '@/features/info/api';
import { persebaran } from '@/features/peta/api';
import { angka } from '@/lib/format';

const tombolUtama =
  'inline-flex h-12 items-center justify-center rounded-full bg-magenta px-8 text-sm font-semibold text-white transition hover:bg-magenta-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2';
const tombolKedua =
  'inline-flex h-12 items-center justify-center rounded-full border border-line-dark px-8 text-sm font-semibold text-ink transition hover:bg-magenta-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2';

// Data beranda disusun ulang paling cepat tiap 60 detik, bukan dibekukan saat build.
export const revalidate = 60;

export default async function Beranda() {
  // Setiap bagian gagal sendiri-sendiri: beranda tetap tampil walau satu data tidak terambil.
  const [semua, siap, peta, info] = await Promise.all([
    daftarKucing({ sort: 'terbaru' }, 12).catch(() => null),
    daftarKucing({ status: 'Tersedia', sort: 'terbaru' }, 12).catch(() => null),
    persebaran().catch(() => null),
    infoPublik().catch(() => null),
  ]);

  // Kucing yang siap diadopsi didahulukan; bila belum ada, tampilkan kucing terdata terbaru.
  const adaSiap = (siap?.kucing.length ?? 0) > 0;
  const sumber = adaSiap ? siap!.kucing : (semua?.kucing ?? []);
  const kolase = [...sumber, ...(semua?.kucing ?? [])]
    .filter((k, i, arr) => k.foto_utama && arr.findIndex((x) => x.id_kucing === k.id_kucing) === i)
    .slice(0, 3);
  const unggulan = sumber.filter((k) => !kolase.some((x) => x.id_kucing === k.id_kucing)).slice(0, 4);

  const statistik = [
    { label: 'Kucing terdata', nilai: semua?.meta.total },
    { label: 'Siap diadopsi', nilai: siap?.meta.total },
    { label: 'Titik lokasi', nilai: peta?.titik.length },
  ].filter((s): s is { label: string; nilai: number } => s.nilai !== undefined);

  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-5">
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              Kucing kampus UNESA, terdata dan siap diadopsi
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-ink-light">Kenali kucing yang tinggal di kampus, lalu ajukan adopsi bila Anda siap merawatnya</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/kucing" className={tombolUtama}>
                Lihat kucing
              </Link>
              <Link href="/peta" className={tombolKedua}>
                Peta lokasi
              </Link>
            </div>
          </div>

          {kolase.length === 3 && (
            <div className="grid h-[320px] grid-cols-2 grid-rows-2 gap-3 sm:h-[420px] lg:col-span-7 lg:h-[460px]">
              {kolase.map((k, i) => (
                <Link
                  key={k.id_kucing}
                  href={`/kucing/${k.id_kucing}`}
                  className={`overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${i === 0 ? 'row-span-2' : ''}`}
                >
                  <CatPhoto src={k.foto_utama} alt={k.nama_kucing} prioritas className="h-full w-full transition duration-300 hover:scale-[1.03]" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {statistik.length > 0 && (
        <section className="border-b border-line" aria-label="Ringkasan">
          <dl className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-line px-4 sm:px-6">
            {statistik.map((s) => (
              <div key={s.label} className="px-4 py-8 first:pl-0 last:pr-0 sm:px-8">
                <dd className="font-display text-3xl font-semibold tabular-nums text-ink sm:text-4xl">{angka(s.nilai)}</dd>
                <dt className="mt-1 text-sm text-ink-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      )}

      {unggulan.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{adaSiap ? 'Siap diadopsi' : 'Terdata terbaru'}</h2>
            <Link
              href={adaSiap ? '/kucing?status=Tersedia' : '/kucing?sort=terbaru'}
              className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-magenta transition hover:text-magenta-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
            >
              Lihat semua
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {unggulan.map((k) => (
              <li key={k.id_kucing} className="flex">
                <div className="flex w-full flex-col [&>a]:flex-1">
                  <CatCard kucing={k} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">Belum bisa mengadopsi</h2>
            <p className="mt-1 text-ink-light">Anda tetap bisa membantu lewat donasi atau laporan kucing yang butuh pertolongan</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/donasi" className={tombolKedua}>
              Donasi
            </Link>
            {info?.pelaporan.form_url && (
              <a href={info.pelaporan.form_url} target="_blank" rel="noopener noreferrer" className={tombolKedua}>
                Lapor kucing
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
