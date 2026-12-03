'use client';

import { Tag, X, ZoomIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FotoKucing } from '../types';
import { CatPhoto } from './cat-photo';

interface Props {
  nama: string;
  kode: string;
  siap: boolean;
  statusLabel: string;
  foto: FotoKucing[];
  /** Dipakai bila galeri kosong tetapi foto utama ada. */
  cadangan: string | null;
}

/** Galeri foto detail kucing: foto utama + strip thumbnail + lightbox (mengikuti prototipe cat-detail.html). */
export function Galeri({ nama, kode, siap, statusLabel, foto, cadangan }: Props) {
  const daftar = foto.length ? foto : cadangan ? [{ id_foto_kucing: 0, url: cadangan, is_utama: true }] : [];
  const awal = Math.max(0, daftar.findIndex((f) => f.is_utama));
  const [aktif, setAktif] = useState(awal);
  const [zoom, setZoom] = useState(false);
  const saatIni = daftar[aktif];

  useEffect(() => {
    if (!zoom) return;
    const tekan = (e: KeyboardEvent) => e.key === 'Escape' && setZoom(false);
    document.addEventListener('keydown', tekan);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tekan);
      document.body.style.overflow = overflow;
    };
  }, [zoom]);

  return (
    <div className="flex flex-col gap-4">
      <div className="group relative overflow-hidden rounded-3xl border border-line bg-white p-3 shadow-card">
        <div className="relative h-[380px] overflow-hidden rounded-2xl bg-cream sm:h-[460px]">
          <button type="button" onClick={() => saatIni && setZoom(true)} className="block h-full w-full cursor-zoom-in" aria-label="Perbesar foto">
            <CatPhoto src={saatIni?.url} alt={nama} prioritas className="h-full w-full transition duration-500 group-hover:scale-105" />
          </button>

          <span className={`pointer-events-none absolute left-4 top-4 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-lg ${siap ? 'bg-sun text-ink' : 'bg-magenta text-white'}`}>
            {siap ? 'Siap Diadopsi' : statusLabel}
          </span>

          <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-2xl border border-line bg-white/95 px-3.5 py-2 shadow-md backdrop-blur-md">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-magenta-50 text-magenta">
              <Tag className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <span className="block font-display text-xs font-bold leading-none text-ink">Kalung Reflektif</span>
              <span className="mt-0.5 block font-mono text-[10px] text-ink-muted">ID: {kode}</span>
            </div>
          </div>

          {saatIni && (
            <button
              type="button"
              onClick={() => setZoom(true)}
              aria-label="Perbesar foto"
              className="absolute bottom-4 right-4 flex h-9 w-9 items-center justify-center rounded-xl bg-ink/70 text-white shadow backdrop-blur-sm transition hover:bg-ink"
            >
              <ZoomIn className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-3 shadow-card">
        <div className="flex items-center justify-between text-xs font-bold text-ink">
          <span>Galeri Foto Kucing</span>
          <span className="text-[11px] font-normal text-ink-muted">{daftar.length} Foto Tersedia</span>
        </div>
        {daftar.length > 0 && (
          <ul className="grid grid-cols-4 gap-2.5 pt-1">
            {daftar.map((f, i) => (
              <li key={f.id_foto_kucing}>
                <button
                  type="button"
                  onClick={() => setAktif(i)}
                  aria-label={`Foto ${i + 1} dari ${daftar.length}`}
                  aria-current={i === aktif}
                  className={`relative block h-20 w-full overflow-hidden rounded-xl border-2 bg-cream transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${
                    i === aktif ? 'border-magenta' : 'border-line hover:opacity-90'
                  }`}
                >
                  <CatPhoto src={f.url} alt="" className="h-full w-full" />
                  <span className="absolute bottom-1 right-1 rounded bg-ink/70 px-1 font-mono text-[9px] text-white">{i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {zoom && saatIni && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 backdrop-blur-md" onClick={() => setZoom(false)} role="dialog" aria-modal="true" aria-label={`Foto ${nama}`}>
          <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setZoom(false)} className="absolute -top-12 right-0 flex items-center gap-1 text-lg font-bold text-white transition hover:text-sun">
              <X className="h-5 w-5" aria-hidden /> Tutup
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={saatIni.url} alt={nama} className="max-h-[80vh] w-auto rounded-3xl border border-white/20 object-contain shadow-2xl" />
            <p className="mt-3 text-xs font-semibold text-white/80">
              {nama} · foto {aktif + 1} dari {daftar.length}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
