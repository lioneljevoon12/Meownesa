'use client';

import { Camera, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { ACCEPT_GAMBAR, periksaBerkas, ukuranBerkas } from '@/features/adopsi/berkas';
import { MAKS_FOTO } from '../types';

interface Props {
  foto: File[];
  onUbah: (f: File[]) => void;
  /** Galat dari backend per foto (kunci `foto.0`, `foto.1`, ...) atau untuk seluruh daftar (`foto`). */
  galat?: (string | undefined)[];
  umum?: string;
  disabled?: boolean;
}

const sama = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

function Pratinjau({ file, nomor, galat, hapus, disabled }: { file: File; nomor: number; galat?: string; hapus: () => void; disabled?: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <li className="flex flex-col gap-1">
      <div className={`relative h-24 w-24 overflow-hidden rounded-xl border bg-cream-dark ${galat ? 'border-coral' : 'border-line'}`}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`Pratinjau foto ${nomor}`} className="h-full w-full object-cover" />
        )}
        <button type="button" onClick={hapus} disabled={disabled} aria-label={`Hapus foto ${nomor}`} className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink/70 text-white transition hover:bg-coral disabled:opacity-60">
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      <span className="w-24 truncate text-[10px] text-ink-muted" title={file.name}>{ukuranBerkas(file.size)}</span>
      {galat && <span role="alert" className="w-24 text-[10px] font-semibold leading-tight text-coral">{galat}</span>}
    </li>
  );
}

/** Pemilih foto lampiran (opsional, maks. 3): pratinjau, hapus, dan pemeriksaan format/ukuran di peramban. */
export function PilihFoto({ foto, onUbah, galat = [], umum, disabled }: Props) {
  const id = useId();
  const [lokal, setLokal] = useState<string | null>(null);

  function tambah(daftar: FileList | null) {
    if (!daftar) return;
    let baru = [...foto];
    let masalah: string | null = null;
    for (const f of Array.from(daftar)) {
      const m = periksaBerkas(f, false);
      if (m) masalah = `${f.name}: ${m}`;
      else if (baru.some((x) => sama(x, f))) masalah = `${f.name} sudah dipilih.`;
      else if (baru.length >= MAKS_FOTO) masalah = `Maksimal ${MAKS_FOTO} foto per kabar.`;
      else baru = [...baru, f];
    }
    setLokal(masalah);
    onUbah(baru);
  }

  const penuh = foto.length >= MAKS_FOTO;

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3">
        <span id={`${id}-label`} className="text-xs font-bold text-ink">Foto (opsional)</span>
        <span className="text-[11px] text-ink-muted">Maks. {MAKS_FOTO} foto, JPG, PNG, atau WebP, tiap foto maks. 5 MB</span>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        {foto.length > 0 && (
          <ul className="contents">
            {foto.map((f, i) => (
              <Pratinjau key={`${f.name}-${f.size}-${f.lastModified}`} file={f} nomor={i + 1} galat={galat[i]} disabled={disabled} hapus={() => { setLokal(null); onUbah(foto.filter((_, j) => j !== i)); }} />
            ))}
          </ul>
        )}
        {!penuh && (
          <label htmlFor={id} className={`flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line bg-cream/30 text-[11px] font-bold text-ink-light transition focus-within:ring-2 focus-within:ring-magenta/30 hover:border-magenta hover:text-magenta ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
            <Camera className="h-5 w-5" aria-hidden />
            Tambah foto
            <input
              id={id}
              type="file"
              accept={ACCEPT_GAMBAR}
              multiple
              disabled={disabled}
              aria-describedby={lokal || umum ? `${id}-galat` : undefined}
              className="sr-only"
              onChange={(e) => {
                tambah(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        )}
      </div>

      {(lokal || umum) && <p id={`${id}-galat`} role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{lokal ?? umum}</p>}
      <p className="mt-1.5 text-[11px] text-ink-muted">Foto ikut ditinjau pengurus dan hanya terlihat oleh Anda dan pengurus. Data lokasi (GPS) pada foto dibuang otomatis.</p>
    </div>
  );
}
