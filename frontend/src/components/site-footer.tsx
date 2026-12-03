import { Lock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { INSTAGRAM_BAWAAN } from '@/features/info/api';

export function SiteFooter({ formUrl, instagramUrl }: { formUrl?: string | null; instagramUrl?: string | null }) {
  return (
    <footer className="mt-auto border-t border-magenta-900/40 bg-ink pb-10 pt-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="flex flex-col gap-3.5 lg:col-span-5">
            <div className="flex items-center gap-3 sm:gap-4">
              <Image src="/images/meownesa-logo.png" alt="MeowNesa" width={130} height={32} className="h-8 w-auto brightness-0 invert sm:h-9" />
              <span className="select-none text-sm font-bold text-white/40" aria-hidden>✕</span>
              <Image src="/images/jagasatwa-logo.png" alt="Jaga Satwa UNESA" width={120} height={28} className="h-7 w-auto brightness-0 invert sm:h-8" />
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-white/75">
              Platform informasi populasi kucing dan adopsi kucing di Universitas Negeri Surabaya bersama komunitas Jaga Satwa UNESA.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-white/80 lg:col-span-2">
            <span className="mb-1 font-display text-sm font-bold text-white">Navigasi</span>
            <Link href="/" className="transition hover:text-sun">Beranda</Link>
            <Link href="/kucing" className="transition hover:text-sun">Informasi Kucing</Link>
            <Link href="/adopsi" className="transition hover:text-sun">Adopsi Kucing</Link>
            <Link href="/artikel" className="transition hover:text-sun">Artikel & Edukasi</Link>
            <Link href="/donasi" className="transition hover:text-sun">Donasi Resmi</Link>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-white/80 lg:col-span-2">
            <span className="mb-1 font-display text-sm font-bold text-white">Layanan &amp; Akses</span>
            <Link href="/adopsi" className="transition hover:text-sun">Formulir Adopsi</Link>
            <Link href="/adopsi/lacak" className="transition hover:text-sun">Lacak Pengajuan</Link>
            <Link href="/admin" className="flex items-center gap-1 font-bold text-sun transition hover:underline">
              <Lock className="h-3 w-3" aria-hidden /> Portal Admin
            </Link>
            {formUrl && (
              <a href={formUrl} target="_blank" rel="noopener noreferrer" className="transition hover:text-sun">Lapor Kucing (G-Form)</a>
            )}
            <a href={instagramUrl || INSTAGRAM_BAWAAN} target="_blank" rel="noopener noreferrer" className="transition hover:text-sun">Instagram Resmi</a>
          </div>

          <div className="flex flex-col gap-2.5 text-xs text-white/80 lg:col-span-3">
            <span className="mb-1 font-display text-sm font-bold text-white">Wilayah Kampus</span>
            <div>
              <strong className="block font-semibold text-white">Kampus Ketintang:</strong>
              <span className="text-white/60">Jl. Ketintang, Gayungan, Surabaya</span>
            </div>
            <div>
              <strong className="block font-semibold text-white">Kampus Lidah Wetan:</strong>
              <span className="text-white/60">Jl. Raya Kampus UNESA, Lakarsantri</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-8 text-xs text-white/60">
          <p>© 2026 MeowNesa × Jaga Satwa UNESA. Dikembangkan oleh Kelompok 7 D4 Manajemen Informatika UNESA.</p>
          <span className="text-white/40">Surabaya, Indonesia</span>
        </div>
      </div>
    </footer>
  );
}
