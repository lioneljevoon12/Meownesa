'use client';

import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FotoKucing } from '@/features/kucing/types';
import { ApiError } from '@/lib/api';
import { hapusFoto, jadikanUtama, unggahFoto } from '../aksi';
import { periksaFoto } from '../helpers';
import { MAKS_FOTO } from '../types';

/** Galeri foto di halaman kucing: unggah (dengan pemeriksaan ukuran/format), jadikan utama, hapus. */
export function GaleriAdmin({ idKucing, galeri: awal }: { idKucing: number; galeri: FotoKucing[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [galeri, setGaleri] = useState(awal);
  const [sibuk, setSibuk] = useState<string | null>(null);
  const [galat, setGalat] = useState<string[]>([]);
  const [konfirmasi, setKonfirmasi] = useState<number | null>(null);

  useEffect(() => setGaleri(awal), [awal]);

  async function unggah(daftar: FileList | null) {
    if (!daftar?.length) return;
    const masalah: string[] = [];
    const lolos: File[] = [];
    let sisa = MAKS_FOTO - galeri.length;
    for (const f of Array.from(daftar)) {
      const m = periksaFoto(f);
      if (m) masalah.push(m);
      else if (sisa <= 0) {
        masalah.push(`Maksimal ${MAKS_FOTO} foto per kucing. Hapus foto lama dahulu.`);
        break;
      } else {
        lolos.push(f);
        sisa--;
      }
    }

    for (const [i, f] of lolos.entries()) {
      setSibuk(`Mengunggah ${i + 1} dari ${lolos.length}`);
      try {
        const foto = await unggahFoto(idKucing, f);
        setGaleri((g) => [...g, foto.data]);
      } catch (e) {
        masalah.push(`${f.name}: ${e instanceof ApiError ? (e.field('foto') ?? e.message) : 'gagal diunggah.'}`);
      }
    }
    setGalat([...new Set(masalah)]);
    setSibuk(null);
    if (input.current) input.current.value = '';
  }

  async function ubah(aksi: () => Promise<{ data: { galeri: FotoKucing[] } }>, pesan: string) {
    setSibuk(pesan);
    setGalat([]);
    try {
      setGaleri((await aksi()).data.galeri);
    } catch (e) {
      setGalat([e instanceof ApiError ? e.message : 'Perubahan gagal. Coba lagi.']);
    } finally {
      setSibuk(null);
      setKonfirmasi(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-dashed border-magenta/30 bg-magenta-50/20 p-3.5">
        <button type="button" disabled={!!sibuk || galeri.length >= MAKS_FOTO} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-magenta px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-60">
          <ImagePlus className="h-4 w-4" aria-hidden /> Unggah foto
        </button>
        <span className="text-[11px] text-ink-muted">{galeri.length} dari {MAKS_FOTO} foto. JPG, PNG, atau WebP, maksimal 5 MB.</span>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Berkas foto" onChange={(e) => unggah(e.target.files)} />
      </div>

      <p role="status" className="mt-2 min-h-4 text-[11px] font-semibold text-ink-muted">{sibuk}</p>
      {galat.length > 0 && (
        <ul role="alert" className="mb-2 flex flex-col gap-0.5 text-[11px] font-semibold text-coral">
          {galat.map((g) => <li key={g}>{g}</li>)}
        </ul>
      )}

      {galeri.length === 0 ? (
        <p className="rounded-xl bg-cream/60 p-6 text-center text-xs text-ink-muted">Belum ada foto. Foto pertama yang diunggah menjadi foto utama di katalog.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {galeri.map((f) => (
            <li key={f.id_foto_kucing} className={`overflow-hidden rounded-xl border bg-cream ${f.is_utama ? 'border-magenta ring-2 ring-magenta/30' : 'border-line'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={f.is_utama ? 'Foto utama' : 'Foto galeri'} loading="lazy" className="h-32 w-full object-cover" />
              <div className="flex items-center justify-between gap-1 p-2">
                {f.is_utama ? (
                  <span className="inline-flex items-center gap-1 rounded-md bg-magenta px-1.5 py-1 text-[10px] font-bold text-white"><Star className="h-3 w-3" aria-hidden /> Foto utama</span>
                ) : (
                  <button type="button" disabled={!!sibuk} onClick={() => ubah(() => jadikanUtama(idKucing, f.id_foto_kucing), 'Mengubah foto utama')} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-bold text-ink-muted hover:text-magenta disabled:opacity-60">
                    <Star className="h-3 w-3" aria-hidden /> Jadikan utama
                  </button>
                )}
                {konfirmasi === f.id_foto_kucing ? (
                  <span className="flex items-center gap-1 text-[10px] font-bold">
                    <button type="button" disabled={!!sibuk} onClick={() => ubah(() => hapusFoto(idKucing, f.id_foto_kucing), 'Menghapus foto')} className="rounded-md bg-coral px-1.5 py-1 text-white disabled:opacity-60">Hapus</button>
                    <button type="button" onClick={() => setKonfirmasi(null)} className="px-1 py-1 text-ink-muted">Batal</button>
                  </span>
                ) : (
                  <button type="button" disabled={!!sibuk} onClick={() => setKonfirmasi(f.id_foto_kucing)} aria-label="Hapus foto" className="rounded-md p-1 text-coral hover:bg-coral-light disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
