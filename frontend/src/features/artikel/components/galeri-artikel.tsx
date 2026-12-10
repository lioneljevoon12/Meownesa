'use client';

import { ChevronLeft, ChevronRight, Image as IkonGambar, X, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FotoArtikel } from '../types';

/** Dokumentasi terkait artikel (article-detail.html): kisi foto yang bisa diperbesar, dengan panah dan Esc di tampilan penuh. */
export function GaleriArtikel({ foto, judul }: { foto: FotoArtikel[]; judul: string }) {
  const [buka, setBuka] = useState<number | null>(null);

  useEffect(() => {
    if (buka === null) return;
    const tekan = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBuka(null);
      else if (e.key === 'ArrowRight') setBuka((i) => (i === null ? i : (i + 1) % foto.length));
      else if (e.key === 'ArrowLeft') setBuka((i) => (i === null ? i : (i - 1 + foto.length) % foto.length));
    };
    document.addEventListener('keydown', tekan);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tekan);
      document.body.style.overflow = overflow;
    };
  }, [buka, foto.length]);

  const teks = (f: FotoArtikel, i: number) => f.keterangan || `${judul}, foto ${i + 1}`;
  const aktif = buka === null ? null : foto[buka];

  return (
    <section aria-labelledby="judul-dokumentasi" className="mt-2 flex flex-col gap-4 border-t border-line pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-dokumentasi" className="flex items-center gap-2 font-display text-base font-bold text-ink sm:text-lg">
          <IkonGambar className="h-4 w-4 text-magenta" aria-hidden />
          <span>Dokumentasi Terkait</span>
        </h2>
        <span className="flex items-center gap-1 text-xs font-medium text-ink-muted">
          <ZoomIn className="h-3 w-3 text-magenta" aria-hidden /> Klik gambar untuk melihat penuh
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {foto.map((f, i) => (
          <li key={f.id_artikel_foto}>
            <button type="button" onClick={() => setBuka(i)} aria-label={`Perbesar foto ${i + 1}: ${teks(f, i)}`} className="group flex w-full cursor-zoom-in flex-col items-center rounded-2xl border border-line bg-cream p-2 text-left shadow-sm transition hover:border-magenta">
              <span className="flex h-48 w-full items-center justify-center overflow-hidden rounded-xl bg-white/60 sm:h-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={teks(f, i)} loading="lazy" className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-105" />
              </span>
              <span className="mt-2 flex w-full items-center justify-between gap-2 px-1 text-[11px] font-medium">
                <span className="truncate text-ink-muted">{f.keterangan || `Foto ${i + 1}`}</span>
                <span className="flex flex-shrink-0 items-center gap-0.5 font-bold text-magenta">
                  <ZoomIn className="h-3 w-3" aria-hidden /> Zoom
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {aktif && buka !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-md" onClick={() => setBuka(null)} role="dialog" aria-modal="true" aria-label={`Foto ${buka + 1} dari ${foto.length}`}>
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setBuka(null)} className="absolute -top-12 right-0 flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white transition hover:text-sun sm:text-sm">
              <X className="h-4 w-4" aria-hidden /> Tutup (ESC)
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={aktif.url} alt={teks(aktif, buka)} className="max-h-[78vh] w-auto max-w-full rounded-2xl border border-white/20 bg-ink/60 object-contain shadow-2xl" />
            <p className="mt-3 max-w-xl text-center text-xs font-semibold text-white/90 sm:text-sm">
              {aktif.keterangan || judul} <span className="ml-1 font-mono text-white/60">{buka + 1}/{foto.length}</span>
            </p>
            {foto.length > 1 && (
              <>
                <button type="button" onClick={() => setBuka((buka - 1 + foto.length) % foto.length)} aria-label="Foto sebelumnya" className="absolute left-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white transition hover:text-sun sm:-left-14">
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button type="button" onClick={() => setBuka((buka + 1) % foto.length)} aria-label="Foto berikutnya" className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white transition hover:text-sun sm:-right-14">
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
