'use client';

import { ArrowUpRight, Calendar, ExternalLink, Globe, LogOut, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LABEL_PERAN } from '@/lib/peran';
import { useSesi } from '@/features/sesi/sesi-provider';
import { judulUntuk, menuUntuk, type ItemNav } from '../nav';
import { IndikatorKoneksi } from '@/features/lapangan/components/indikator-koneksi';
import { LoncengNotifikasi } from './lonceng-notifikasi';

const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

const tanggalHariIni = () => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date());

/**
 * Kerangka panel admin (prototipe components/admin-layout.js): sidebar gelap dengan menu sesuai peran, bilah atas
 * dengan judul/breadcrumb/tanggal, dan laci geser di layar kecil. Sidebar tetap di tempat; hanya konten yang bergulir.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { profil, keluar } = useSesi();
  const path = usePathname();
  const [terbuka, setTerbuka] = useState(false);
  const [tanggal, setTanggal] = useState('');
  const menu = menuUntuk(profil.role);
  const { judul, breadcrumb } = judulUntuk(path);

  useEffect(() => setTanggal(tanggalHariIni()), []);
  // Tutup laci setelah berpindah halaman atau menekan Esc.
  useEffect(() => setTerbuka(false), [path]);
  useEffect(() => {
    if (!terbuka) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setTerbuka(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [terbuka]);

  const cocok = (href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));
  const aktif = (m: ItemNav) => cocok(m.href) || !!m.alias?.some(cocok);

  return (
    <div className="flex min-h-screen flex-1 bg-cream print:block print:min-h-0 print:bg-white">
      {terbuka && <div className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setTerbuka(false)} aria-hidden />}

      <aside
        id="admin-sidebar"
        aria-label="Navigasi admin"
        className={`fixed inset-y-0 left-0 z-50 w-64 print:hidden transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${terbuka ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex h-full select-none flex-col justify-between overflow-y-auto border-r border-magenta-900/40 bg-ink text-white">
          <div>
            <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
              <div className="flex items-center gap-2.5">
                <Link href={menu[0]?.href ?? '/admin'} aria-label="Beranda panel">
                  <Image src="/images/meownesa-logo.png" alt="MeowNesa" width={110} height={24} className="h-6 w-auto brightness-0 invert" />
                </Link>
                <span className="text-xs font-bold text-white/30" aria-hidden>✕</span>
                <span className="rounded-md bg-magenta px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                  {profil.role === 'superadmin' ? 'SUPER' : 'ADMIN'}
                </span>
              </div>
              <button type="button" onClick={() => setTerbuka(false)} className="p-1 text-white/70 hover:text-white lg:hidden" aria-label="Tutup menu">
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-white/5 bg-white/5 px-6 py-3 text-xs text-white/70">
              <Image src="/images/jagasatwa-logo.png" alt="" width={70} height={16} className="h-4 w-auto brightness-0 invert" />
              <span className="truncate font-semibold">Komunitas Jaga Satwa UNESA</span>
            </div>

            <nav className="space-y-1.5 p-4 text-xs font-semibold">
              {menu.map((m) => {
                const on = aktif(m);
                return (
                  <Link
                    key={m.id}
                    href={m.href}
                    aria-current={on ? 'page' : undefined}
                    className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 transition ${on ? 'bg-magenta font-bold text-white shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'}`}
                  >
                    <span className="flex items-center gap-3">
                      <m.ikon className={`h-4 w-4 transition ${on ? 'text-sun' : 'text-white/70 group-hover:text-sun'}`} aria-hidden />
                      <span>{m.label}</span>
                    </span>
                    {m.lencana && <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${m.lencana.kelas}`}>{m.lencana.teks}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 p-4">
            <Link href="/" target="_blank" className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-xs font-semibold text-white/90 transition hover:bg-white/10">
              <span className="flex items-center gap-2">
                <ExternalLink className="h-3.5 w-3.5 text-sun" aria-hidden /> Lihat Website Publik
              </span>
              <ArrowUpRight className="h-3 w-3 text-white/40" aria-hidden />
            </Link>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/10 p-3">
              <Link href="/admin/akun" className="flex min-w-0 items-center gap-2.5" title="Akun saya">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-magenta text-xs font-bold text-white shadow-sm">{inisial(profil.nama)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-white">{profil.nama}</span>
                  <span className="block truncate text-[10px] font-semibold text-amber-300">{LABEL_PERAN[profil.role]}</span>
                </span>
              </Link>
              <button type="button" onClick={keluar} title="Keluar" aria-label="Keluar" className="rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-coral">
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-20 print:hidden items-center justify-between border-b border-line bg-white px-4 shadow-sm sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setTerbuka(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink transition hover:bg-cream lg:hidden"
              aria-label="Buka menu"
              aria-expanded={terbuka}
              aria-controls="admin-sidebar"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <span>MeowNesa Admin</span>
                <span aria-hidden>/</span>
                <span className="font-semibold text-magenta">{breadcrumb}</span>
              </div>
              <h1 className="font-display text-xl font-extrabold leading-tight text-ink sm:text-2xl">{judul}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden items-center gap-2 rounded-full border border-line bg-cream px-3.5 py-1.5 text-xs font-medium text-ink-light sm:flex" aria-label="Tanggal hari ini">
              <Calendar className="h-3.5 w-3.5 text-magenta" aria-hidden />
              <span suppressHydrationWarning>{tanggal || ' '}</span>
            </div>
            <IndikatorKoneksi />
            {profil.role === 'admin' && <LoncengNotifikasi />}
            <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-xl bg-magenta px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark md:flex">
              <Globe className="h-3.5 w-3.5" aria-hidden /> Web Publik
            </Link>
          </div>
        </header>

        <main id="konten" tabIndex={-1} className="flex-1 outline-none p-4 sm:p-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
