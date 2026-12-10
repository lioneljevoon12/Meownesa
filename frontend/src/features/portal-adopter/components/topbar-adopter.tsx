'use client';

import { Globe } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { TombolKeluar } from '@/features/sesi/components/tombol-keluar';
import { useSesi } from '@/features/sesi/sesi-provider';

/** Bilah atas area adopter: logo, nama pemilik akun, tautan ke web publik, dan keluar. */
export function TopbarAdopter() {
  const { profil } = useSesi();

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <Link href="/adopter" aria-label="Beranda portal adopter">
            <Image src="/images/meownesa-logo.png" alt="MeowNesa" width={110} height={24} className="h-6 w-auto" />
          </Link>
          <span className="rounded-md bg-magenta px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">Adopter</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-[12rem] truncate text-xs font-semibold text-ink-light sm:block" title={profil.nama}>{profil.nama}</span>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-bold text-ink transition hover:bg-cream">
            <Globe className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Website Publik</span>
            <span className="sm:hidden">Web</span>
          </Link>
          <TombolKeluar />
        </div>
      </div>
    </header>
  );
}
