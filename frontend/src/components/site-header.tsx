'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import { NAV_UTAMA } from '@/lib/nav';

export function SiteHeader() {
  const [terbuka, setTerbuka] = useState(false);
  const path = usePathname();
  const aktif = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3" aria-label="MeowNesa × Jaga Satwa UNESA, ke beranda">
          <Image src="/images/meownesa-logo.png" alt="MeowNesa" width={120} height={28} className="h-6 w-auto brightness-0 sm:h-7" priority />
          <span className="select-none text-xs font-bold text-ink/20" aria-hidden>✕</span>
          <Image src="/images/jagasatwa-logo.png" alt="Jaga Satwa UNESA" width={110} height={24} className="h-5 w-auto brightness-0 sm:h-6" priority />
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-semibold text-ink-light lg:flex" aria-label="Navigasi utama">
          {NAV_UTAMA.map((n) => (
            <Link key={n.href} href={n.href} className={`transition ${aktif(n.href) ? 'font-bold text-magenta' : 'hover:text-magenta'}`} aria-current={aktif(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/adopsi/lacak" className="flex items-center gap-1.5 rounded-full border border-line bg-cream px-4 py-2.5 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta">
            <Search className="h-3.5 w-3.5 text-magenta" aria-hidden /> Lacak Pengajuan
          </Link>
          <Link href="/adopsi" className="flex items-center gap-1.5 rounded-full bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
            <FileText className="h-3.5 w-3.5" aria-hidden /> Ajukan Adopsi
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setTerbuka((v) => !v)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line transition hover:bg-cream lg:hidden"
          aria-label={terbuka ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={terbuka}
        >
          {terbuka ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {terbuka && (
        <div className="flex flex-col gap-3 border-t border-line bg-white px-5 py-4 text-sm font-semibold lg:hidden">
          {NAV_UTAMA.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setTerbuka(false)} className={`py-2 ${aktif(n.href) ? 'font-bold text-magenta' : 'hover:text-magenta'}`}>
              {n.label}
            </Link>
          ))}
          <div className="flex flex-col gap-2 border-t border-line pt-3">
            <Link href="/adopsi/lacak" onClick={() => setTerbuka(false)} className="flex items-center justify-center gap-1.5 rounded-xl border border-line py-2.5 text-xs font-bold">
              <Search className="h-3.5 w-3.5 text-magenta" aria-hidden /> Lacak Pengajuan
            </Link>
            <Link href="/adopsi" onClick={() => setTerbuka(false)} className="flex items-center justify-center gap-1.5 rounded-xl bg-magenta py-2.5 text-xs font-bold text-white">
              <FileText className="h-3.5 w-3.5" aria-hidden /> Ajukan Adopsi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
