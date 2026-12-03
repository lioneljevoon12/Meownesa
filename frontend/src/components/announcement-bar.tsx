'use client';

import { AlertTriangle, HeartHandshake, Search, ShieldCheck, Stethoscope, Tag, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const PENGUMUMAN = [
  {
    label: 'Populasi Resmi',
    icon: ShieldCheck,
    warna: 'bg-sun text-ink',
    isi: (
      <>
        Kucing yang terdata di sistem ini adalah kucing binaan <strong>Jaga Satwa UNESA</strong> sejak 2021.
      </>
    ),
  },
  {
    label: 'Sterilisasi Medis',
    icon: Stethoscope,
    warna: 'bg-emerald-400 text-ink',
    isi: (
      <>
        100% kucing terdata telah divaksinasi &amp; disteril berkala bersama <strong>Klinik Nusantara Vet</strong>.
      </>
    ),
  },
  {
    label: 'Proteksi Kalung',
    icon: Tag,
    warna: 'bg-coral text-white',
    isi: <>Dilarang melepas kalung kucing UNESA! Kalung reflektif melindungi anabul di malam hari.</>,
  },
];

/** Bar pengumuman di atas navbar: berputar tiap 4 detik, bisa ditutup (mengikuti prototipe). */
export function AnnouncementBar({ formUrl }: { formUrl?: string | null }) {
  const [tutup, setTutup] = useState(false);
  const [indeks, setIndeks] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setIndeks((i) => (i + 1) % PENGUMUMAN.length), 4000);
    return () => clearInterval(t);
  }, []);

  if (tutup) return null;

  return (
    <div className="select-none border-b border-magenta-dark/30 bg-magenta px-4 py-2 text-xs text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex h-5 min-w-0 flex-1 items-center gap-2 overflow-hidden" role="status" aria-live="off">
          <div className="flex flex-col transition-transform duration-500" style={{ transform: `translateY(-${indeks * 20}px)` }}>
            {PENGUMUMAN.map((p) => (
              <div key={p.label} className="flex h-5 items-center gap-2">
                <span className={`flex flex-shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${p.warna}`}>
                  <p.icon className="h-3 w-3" aria-hidden /> {p.label}
                </span>
                <span className="truncate">{p.isi}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-3 text-xs">
          <Link href="/donasi" className="flex items-center gap-1 font-bold text-sun hover:underline">
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden /> Donasi Resmi
          </Link>
          {formUrl && (
            <>
              <span className="text-white/40">•</span>
              <a href={formUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-bold text-sun hover:underline">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Lapor Kucing (G-Form)
              </a>
            </>
          )}
          <span className="text-white/40">•</span>
          <Link href="/adopsi/lacak" className="flex items-center gap-1 font-medium text-white/90 hover:underline">
            <Search className="h-3.5 w-3.5" aria-hidden /> Lacak Pengajuan
          </Link>
          <span className="text-white/40">|</span>
          <button
            type="button"
            onClick={() => setTutup(true)}
            title="Tutup Notifikasi"
            aria-label="Tutup Notifikasi"
            className="flex h-5 w-5 items-center justify-center rounded-full font-bold text-white/80 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
