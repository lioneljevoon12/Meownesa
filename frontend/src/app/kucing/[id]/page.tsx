import { ArrowLeft, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { detailKucing } from '@/features/kucing/api';
import { Galeri } from '@/features/kucing/components/galeri';
import { StatusBadge } from '@/features/kucing/components/status-badge';
import { formatUsia } from '@/lib/format';

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const k = await detailKucing(id).catch(() => null);
  if (!k) return { title: 'Kucing tidak ditemukan' };
  return {
    title: k.nama_kucing,
    description: [k.status_label, k.jenis_kelamin, k.kelompok_usia, k.lokasi?.nama_lokasi].filter(Boolean).join(' · '),
    openGraph: k.foto_utama ? { images: [k.foto_utama] } : undefined,
  };
}

export default async function DetailKucing({ params }: { params: Params }) {
  const { id } = await params;
  const k = await detailKucing(id);
  if (!k) notFound();

  const baris: [string, string | null][] = [
    ['Jenis kelamin', k.jenis_kelamin],
    ['Kelompok usia', k.kelompok_usia],
    ['Perkiraan usia', formatUsia(k.perkiraan_usia_bulan)],
    ['Warna bulu', k.warna_bulu],
    ['Steril', k.status_steril === 'Tidak Diketahui' ? 'Belum diketahui' : k.status_steril],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/kucing"
        className="inline-flex items-center gap-1.5 rounded-md text-sm text-ink-light transition hover:text-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
      >
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        Semua kucing
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Galeri nama={k.nama_kucing} foto={k.galeri} cadangan={k.foto_utama} />
        </div>

        <div className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs tabular-nums text-ink-muted">{k.kode_kucing}</span>
            <StatusBadge status={k.status_kucing} label={k.status_label} />
          </div>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-ink">{k.nama_kucing}</h1>

          {k.lokasi && (
            <Link
              href={`/kucing?id_lokasi=${k.lokasi.id_lokasi}`}
              className="mt-2 inline-flex items-center gap-1.5 rounded-md text-sm text-ink-light transition hover:text-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
            >
              <MapPin size={16} strokeWidth={1.5} aria-hidden />
              {k.lokasi.nama_lokasi}, {k.lokasi.nama_kampus}
            </Link>
          )}

          {k.deskripsi && <p className="mt-5 leading-relaxed text-ink-light">{k.deskripsi}</p>}

          <dl className="mt-6 divide-y divide-line rounded-2xl border border-line bg-white">
            {baris
              .filter(([, v]) => v)
              .map(([label, nilai]) => (
                <div key={label} className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="text-right font-medium text-ink">{nilai}</dd>
                </div>
              ))}
          </dl>

          <div className="mt-6">
            {k.status_kucing === 'Tersedia' ? (
              <Link
                href={`/adopsi?kucing=${k.id_kucing}`}
                className="inline-flex h-12 items-center justify-center rounded-full bg-magenta px-8 text-sm font-semibold text-white transition hover:bg-magenta-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
              >
                Ajukan adopsi
              </Link>
            ) : (
              <p className="text-sm text-ink-muted">Kucing ini belum dibuka untuk adopsi</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
