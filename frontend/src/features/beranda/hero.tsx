import { Check, Info, MapPin, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { labelSteril, labelUsia, simbolGender, siapAdopsi } from '@/features/kucing/helpers';
import type { Kucing } from '@/features/kucing/types';

export function Hero({ kucingMinggu: k, jumlahKampus }: { kucingMinggu: Kucing | null; jumlahKampus: number }) {
  return (
    <section id="beranda" className="relative overflow-hidden border-b border-line/60 bg-cream pb-20 pt-12 lg:pb-28 lg:pt-20">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/images/hero-kucing.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70 contrast-[1.05] saturate-[1.1] lg:object-[center_35%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/70 to-cream/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-transparent to-cream/30" />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="inline-flex w-fit items-center gap-2.5 rounded-full border-2 border-magenta/20 bg-white/90 px-4 py-2 shadow-sm backdrop-blur-sm">
            <Image src="/images/jagasatwa-logo.png" alt="Logo Jaga Satwa UNESA" width={90} height={20} className="h-4 w-auto object-contain brightness-0 sm:h-5" />
            <span className="text-xs font-bold tracking-wide text-magenta">Platform Resmi Komunitas Jaga Satwa UNESA</span>
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Hewan Sejahtera, <br />
            <span className="relative inline-block text-magenta">
              Hidup Gembira
              <svg className="absolute -bottom-2 left-0 w-full text-sun" viewBox="0 0 200 12" fill="currentColor" aria-hidden>
                <path d="M0,8 Q50,0 100,6 T200,8 L200,12 L0,12 Z" />
              </svg>
            </span>{' '}
            di Kampus UNESA.
          </h1>

          <p className="max-w-2xl text-base font-normal leading-relaxed text-ink-light sm:text-lg">
            Meownesa membantu komunitas <strong>Jaga Satwa UNESA</strong> mengelola data populasi kucing resmi di <strong>Kampus Ketintang &amp; Lidah Wetan</strong>, riwayat kesehatan &amp;
            sterilisasi klinik, hingga proses adopsi terverifikasi yang aman dan bertanggung jawab.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/kucing"
              className="flex items-center gap-2 rounded-full bg-magenta px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-magenta-dark hover:shadow-xl sm:text-base"
            >
              <Info className="h-4 w-4" aria-hidden />
              <span>Buka Informasi Kucing</span>
            </Link>
            <a
              href="#kalung"
              className="flex items-center gap-2 rounded-full border-2 border-magenta/20 bg-white/90 px-6 py-3.5 text-sm font-bold text-ink shadow-sm transition hover:border-magenta hover:bg-white sm:text-base"
            >
              <ShieldCheck className="h-4 w-4 text-magenta" aria-hidden />
              <span>Program Kalung Kucing</span>
            </a>
          </div>

          <dl className="grid max-w-xl grid-cols-3 gap-3 border-t border-line/80 pt-6">
            <div className="flex flex-col">
              <dd className="font-display text-2xl font-black text-magenta sm:text-3xl">100%</dd>
              <dt className="text-xs font-medium text-ink-muted">Sterilisasi Terjadwal</dt>
            </div>
            <div className="flex flex-col">
              <dd className="font-display text-2xl font-black text-ink sm:text-3xl">{jumlahKampus || 2} Kampus</dd>
              <dt className="text-xs font-medium text-ink-muted">Ketintang &amp; Lidah Wetan</dt>
            </div>
            <div className="flex flex-col">
              <dd className="font-display text-2xl font-black text-coral sm:text-3xl">Terdata</dd>
              <dt className="text-xs font-medium text-ink-muted">Kalung Reflektif Resmi</dt>
            </div>
          </dl>
        </div>

        {k && <KucingMinggu k={k} />}
      </div>
    </section>
  );
}

function KucingMinggu({ k }: { k: Kucing }) {
  const siap = siapAdopsi(k);
  const steril = labelSteril(k);
  const gender = simbolGender(k);
  const usia = labelUsia(k);

  return (
    <div className="relative lg:col-span-5">
      <div className="flex flex-col gap-4 rounded-3xl border-2 border-magenta/20 bg-white/95 p-5 shadow-card backdrop-blur-md transition-all duration-300 hover:shadow-xl">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 font-display text-xs font-black uppercase tracking-wider text-ink shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Cat of The Week
            </span>
            <span className="text-xs font-semibold text-ink-muted">Pilihan Minggu Ini</span>
          </div>
          {k.lokasi && (
            <span className="rounded-full border border-magenta/20 bg-magenta-50 px-2.5 py-0.5 text-[11px] font-bold text-magenta">{k.lokasi.nama_kampus}</span>
          )}
        </div>

        <div className="group relative h-72 overflow-hidden rounded-2xl bg-cream">
          <CatPhoto src={k.foto_utama} alt={`${k.nama_kucing} - Cat of The Week`} prioritas className="h-full w-full transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
            <div className="min-w-0">
              {k.lokasi && (
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sun">
                  <MapPin className="h-3 w-3 shrink-0" aria-hidden /> <span className="truncate">{k.lokasi.nama_lokasi}</span>
                </span>
              )}
              <h3 className="truncate font-display text-2xl font-extrabold leading-tight">{k.nama_kucing}</h3>
            </div>
            <span className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold text-white shadow ${siap ? 'bg-emerald-500' : 'bg-magenta'}`}>
              {siap ? <Check className="h-3.5 w-3.5" aria-hidden /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
              {siap ? 'Siap Adopsi' : 'Terdata Kampus'}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          {k.deskripsi && <p className="line-clamp-3 text-xs leading-relaxed text-ink-light">{k.deskripsi}</p>}
          <div className="flex flex-wrap gap-1.5 pt-1">
            <span className="flex items-center gap-1 rounded-md border border-line bg-cream px-2 py-0.5 text-[10px] font-semibold text-ink">
              <Tag className="h-3 w-3 text-magenta" aria-hidden /> Kalung ({k.kode_kucing})
            </span>
            {steril && (
              <span
                className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                  k.status_steril === 'Sudah' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-sun/30 bg-sun/20 text-ink'
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden /> {steril}
              </span>
            )}
            {(gender || usia) && (
              <span className="rounded-md border border-magenta/15 bg-magenta-50 px-2 py-0.5 text-[10px] font-semibold text-magenta">{[gender, usia].filter(Boolean).join(' • ')}</span>
            )}
          </div>
        </div>

        <div className="border-t border-line pt-2">
          <Link href={`/kucing/${k.id_kucing}`} className="block w-full rounded-xl bg-magenta py-2.5 text-center text-xs font-bold text-white shadow transition hover:bg-magenta-dark">
            Lihat Profil Lengkap &amp; Galeri {k.nama_kucing} →
          </Link>
        </div>
      </div>
    </div>
  );
}
