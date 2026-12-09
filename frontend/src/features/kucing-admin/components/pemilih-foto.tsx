'use client';

import { ImagePlus, Star, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { periksaFoto, ukuranFoto } from '../helpers';
import { MAKS_FOTO } from '../types';

interface Props {
  berkas: File[];
  onUbah: (b: File[]) => void;
  utama: number;
  onUtama: (i: number) => void;
  disabled?: boolean;
}

/** Pilih foto sebelum data kucing disimpan: pratinjau, batas ukuran/format, dan penanda foto utama. */
export function PemilihFoto({ berkas, onUbah, utama, onUtama, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [galat, setGalat] = useState<string[]>([]);
  const pratinjau = useMemo(() => berkas.map((b) => URL.createObjectURL(b)), [berkas]);

  useEffect(() => () => pratinjau.forEach((u) => URL.revokeObjectURL(u)), [pratinjau]);

  function tambah(daftar: FileList | null) {
    if (!daftar) return;
    const baru: File[] = [];
    const masalah: string[] = [];
    for (const f of Array.from(daftar)) {
      const m = periksaFoto(f);
      if (m) masalah.push(m);
      else if (berkas.length + baru.length >= MAKS_FOTO) {
        masalah.push(`Maksimal ${MAKS_FOTO} foto per kucing.`);
        break;
      } else baru.push(f);
    }
    setGalat([...new Set(masalah)]);
    if (baru.length) onUbah([...berkas, ...baru]);
    if (input.current) input.current.value = '';
  }

  function buang(i: number) {
    onUbah(berkas.filter((_, n) => n !== i));
    onUtama(i === utama ? 0 : i < utama ? utama - 1 : utama);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-dashed border-magenta/30 bg-magenta-50/20 p-3.5">
        <button
          type="button"
          disabled={disabled || berkas.length >= MAKS_FOTO}
          onClick={() => input.current?.click()}
          className="inline-flex items-center gap-2 rounded-xl bg-magenta px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ImagePlus className="h-4 w-4" aria-hidden /> Pilih foto
        </button>
        <span className="text-[11px] text-ink-muted">JPG, PNG, atau WebP, maksimal 5 MB per foto, hingga {MAKS_FOTO} foto</span>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Berkas foto" onChange={(e) => tambah(e.target.files)} />
      </div>

      {galat.length > 0 && (
        <ul role="alert" className="mt-2 flex flex-col gap-0.5 text-[11px] font-semibold text-coral">
          {galat.map((g) => <li key={g}>{g}</li>)}
        </ul>
      )}

      {berkas.length > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {berkas.map((b, i) => (
            <li key={`${b.name}-${b.lastModified}-${i}`} className={`relative overflow-hidden rounded-xl border bg-cream ${i === utama ? 'border-magenta ring-2 ring-magenta/30' : 'border-line'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pratinjau[i]} alt={`Pratinjau ${b.name}`} className="h-24 w-full object-cover" />
              <div className="flex items-center justify-between gap-1 p-1.5">
                <button
                  type="button"
                  onClick={() => onUtama(i)}
                  aria-pressed={i === utama}
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-bold ${i === utama ? 'bg-magenta text-white' : 'text-ink-muted hover:text-magenta'}`}
                >
                  <Star className="h-3 w-3" aria-hidden /> {i === utama ? 'Foto utama' : 'Jadikan utama'}
                </button>
                <span className="text-[10px] text-ink-muted">{ukuranFoto(b.size)}</span>
              </div>
              <button type="button" onClick={() => buang(i)} disabled={disabled} aria-label={`Buang ${b.name}`} className="absolute right-1 top-1 rounded-full bg-ink/70 p-1 text-white hover:bg-ink">
                <X className="h-3 w-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
