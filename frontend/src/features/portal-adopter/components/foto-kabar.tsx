'use client';

import { ChevronLeft, ChevronRight, CircleAlert, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ambilBerkas } from '@/features/adopsi-admin/aksi';
import type { FotoLaporan } from '../types';

interface Props {
  foto: FotoLaporan[];
  /** Path API satu foto (privat, butuh sesi), mis. "adopter/kucing-saya/1/laporan/5/foto/9". */
  pathFoto: (idFoto: number) => string;
  /** Untuk teks alternatif, mis. "Foto kabar 3 Desember 2026". */
  keterangan: string;
}

type Keadaan = { url: string } | { galat: string };

/**
 * Foto lampiran sebuah kabar. Berkas privat, jadi diambil lewat permintaan bersesi (bukan tag gambar ke URL publik)
 * dan baru dimuat saat kotaknya terlihat di layar; foto yang sama dipakai untuk tampilan penuh (tanpa unduh ulang).
 */
export function FotoKabar({ foto, pathFoto, keterangan }: Props) {
  const [data, setData] = useState<Record<number, Keadaan>>({});
  const [terbuka, setTerbuka] = useState<number | null>(null);
  const diminta = useRef(new Set<number>());
  const pathRef = useRef(pathFoto);
  pathRef.current = pathFoto;
  const urls = useRef(new Set<string>());

  const muat = useCallback(
    async (id: number) => {
      if (diminta.current.has(id)) return;
      diminta.current.add(id);
      try {
        const { blob } = await ambilBerkas(pathRef.current(id));
        const url = URL.createObjectURL(blob);
        urls.current.add(url);
        setData((d) => ({ ...d, [id]: { url } }));
      } catch (e) {
        setData((d) => ({ ...d, [id]: { galat: e instanceof Error ? e.message : 'Foto gagal dimuat.' } }));
      }
    },
    [],
  );

  useEffect(() => {
    const dilepas = urls.current;
    return () => dilepas.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  if (foto.length === 0) return null;

  return (
    <>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Foto lampiran: ${keterangan}`}>
        {foto.map((f, i) => (
          <li key={f.id_foto}>
            <Kotak id={f.id_foto} nomor={i + 1} keadaan={data[f.id_foto]} muat={muat} buka={() => setTerbuka(i)} />
          </li>
        ))}
      </ul>
      {terbuka !== null && <Penampil foto={foto} awal={terbuka} data={data} muat={muat} keterangan={keterangan} tutup={() => setTerbuka(null)} />}
    </>
  );
}

function Kotak({ id, nomor, keadaan, muat, buka }: { id: number; nomor: number; keadaan?: Keadaan; muat: (id: number) => void; buka: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      muat(id);
      return;
    }
    const pengamat = new IntersectionObserver(
      (entri) => {
        if (entri.some((e) => e.isIntersecting)) {
          muat(id);
          pengamat.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    pengamat.observe(el);
    return () => pengamat.disconnect();
  }, [id, muat]);

  const galat = keadaan && 'galat' in keadaan ? keadaan.galat : null;

  return (
    <button
      ref={ref}
      type="button"
      onClick={buka}
      disabled={!keadaan || !!galat}
      aria-label={galat ? `Foto ${nomor} gagal dimuat: ${galat}` : `Buka foto ${nomor}`}
      className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl border border-line bg-cream-dark transition hover:border-magenta disabled:cursor-default disabled:hover:border-line"
    >
      {keadaan && 'url' in keadaan ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={keadaan.url} alt="" className="h-full w-full object-cover" />
      ) : galat ? (
        <CircleAlert className="h-5 w-5 text-coral" aria-hidden />
      ) : (
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-magenta border-t-transparent" aria-hidden />
      )}
    </button>
  );
}

function Penampil({ foto, awal, data, muat, keterangan, tutup }: { foto: FotoLaporan[]; awal: number; data: Record<number, Keadaan>; muat: (id: number) => void; keterangan: string; tutup: () => void }) {
  const [i, setI] = useState(awal);
  const kini = foto[i];
  const keadaan = data[kini.id_foto];

  useEffect(() => {
    muat(kini.id_foto);
  }, [kini.id_foto, muat]);

  useEffect(() => {
    const tombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tutup();
      else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
      else if (e.key === 'ArrowRight') setI((n) => Math.min(foto.length - 1, n + 1));
    };
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [foto.length, tutup]);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Foto ${i + 1} dari ${foto.length}: ${keterangan}`} onClick={tutup}>
      <div className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h3 className="truncate font-display text-base font-bold text-ink">Foto {i + 1} dari {foto.length} <span className="text-xs font-normal text-ink-muted">· {keterangan}</span></h3>
          <button type="button" onClick={tutup} aria-label="Tutup" autoFocus className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div className="relative flex min-h-48 items-center justify-center overflow-auto bg-cream/40 p-3">
          {keadaan && 'url' in keadaan ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={keadaan.url} alt={`Foto ${i + 1}: ${keterangan}`} className="max-h-[70vh] w-auto max-w-full rounded-xl object-contain" />
          ) : keadaan && 'galat' in keadaan ? (
            <p role="alert" className="flex items-center gap-1.5 py-10 text-xs font-semibold text-coral"><CircleAlert className="h-4 w-4" aria-hidden /> {keadaan.galat}</p>
          ) : (
            <div role="status" className="flex flex-col items-center gap-2 py-10 text-xs font-semibold text-ink-muted">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-magenta border-t-transparent" aria-hidden />
              Memuat gambar
            </div>
          )}
        </div>
        {foto.length > 1 && (
          <div className="flex items-center justify-between border-t border-line px-5 py-2.5">
            <button type="button" onClick={() => setI(i - 1)} disabled={i === 0} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-ink transition hover:bg-cream disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" aria-hidden /> Sebelumnya
            </button>
            <button type="button" onClick={() => setI(i + 1)} disabled={i === foto.length - 1} className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-bold text-ink transition hover:bg-cream disabled:opacity-40">
              Berikutnya <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
