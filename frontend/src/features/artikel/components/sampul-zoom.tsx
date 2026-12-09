'use client';

import { X, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';

/** Gambar sampul artikel yang bisa diperbesar (lightbox, tutup dengan Esc atau klik latar). */
export function SampulZoom({ src, alt }: { src: string; alt: string }) {
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    if (!buka) return;
    const tekan = (e: KeyboardEvent) => e.key === 'Escape' && setBuka(false);
    document.addEventListener('keydown', tekan);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tekan);
      document.body.style.overflow = overflow;
    };
  }, [buka]);

  return (
    <>
      <button type="button" onClick={() => setBuka(true)} aria-label="Perbesar gambar sampul" className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-line bg-cream shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="h-auto max-h-[420px] w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-xl bg-ink/80 px-3 py-1.5 text-[11px] font-bold text-white opacity-90 shadow backdrop-blur-md transition group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5 text-sun" aria-hidden />
          <span>Klik untuk Perbesar Foto</span>
        </span>
      </button>

      {buka && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-md" onClick={() => setBuka(false)} role="dialog" aria-modal="true" aria-label={alt}>
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setBuka(false)} className="absolute -top-12 right-0 flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white transition hover:text-sun sm:text-sm">
              <X className="h-4 w-4" aria-hidden /> Tutup (ESC)
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={alt} className="max-h-[80vh] w-auto max-w-full rounded-2xl border border-white/20 bg-ink/60 object-contain shadow-2xl" />
            <p className="mt-3 max-w-xl text-center text-xs font-semibold text-white/90 sm:text-sm">{alt}</p>
          </div>
        </div>
      )}
    </>
  );
}
