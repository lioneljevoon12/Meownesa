'use client';

import { ArrowLeft, ArrowRight, ImagePlus, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { geser, lepasPratinjau, tambahBerkas, type ItemGaleri } from '../galeri';
import { MAKS_FOTO_GALERI, MAKS_KETERANGAN_FOTO } from '../types';

interface Props {
  item: ItemGaleri[];
  ubah: (item: ItemGaleri[]) => void;
  /** Foto lama yang dibuang; dihapus di server saat artikel disimpan. */
  buang: (id: number) => void;
  galat: string | null;
  setGalat: (pesan: string | null) => void;
  nonaktif: boolean;
}

/** Galeri foto dokumentasi di editor (prototipe cms.html): unggah banyak foto, beri keterangan, atur urutan. */
export function GaleriEditor({ item, ubah, buang, galat, setGalat, nonaktif }: Props) {
  const input = useRef<HTMLInputElement>(null);

  function pilih(daftar: FileList | null) {
    if (!daftar?.length) return;
    const h = tambahBerkas(item, [...daftar]);
    ubah(h.item);
    setGalat(h.galat);
    if (input.current) input.current.value = '';
  }

  function keluarkan(i: number) {
    const f = item[i];
    if (f.jenis === 'lama') buang(f.id);
    else lepasPratinjau(f);
    ubah(item.filter((_, n) => n !== i));
    setGalat(null);
  }

  const ubahKeterangan = (i: number, teks: string) => ubah(item.map((f, n) => (n === i ? { ...f, keterangan: teks } : f)));

  return (
    <div className="space-y-3 rounded-2xl border border-line bg-cream/30 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-ink">Galeri Foto Dokumentasi</p>
          <span className="text-[11px] text-ink-muted">Opsional. Unggah foto kegiatan, beri keterangan, dan atur urutannya. Tampil di bagian Dokumentasi Terkait.</span>
        </div>
        <span className="flex-shrink-0 rounded-md border border-magenta/20 bg-magenta-50 px-2 py-0.5 text-[11px] font-bold tabular-nums text-magenta">
          {item.length} / {MAKS_FOTO_GALERI} foto
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={nonaktif || item.length >= MAKS_FOTO_GALERI} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-magenta px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:opacity-60">
          <ImagePlus className="h-4 w-4" aria-hidden />
          Tambah Foto
        </button>
        <span className="text-[11px] text-ink-muted">JPG, PNG, atau WebP, maksimal 5 MB per foto, minimal 200x200 px. Perubahan galeri diterapkan saat artikel disimpan.</span>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Berkas foto galeri" onChange={(e) => pilih(e.target.files)} />
      </div>
      {galat && <p role="alert" className="text-[11px] font-semibold text-coral">{galat}</p>}

      {item.length === 0 ? (
        <p className="flex min-h-[72px] items-center justify-center rounded-xl border border-dashed border-line text-center text-[11px] text-ink-muted">Belum ada foto galeri.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-3">
          {item.map((f, i) => (
            <li key={f.kunci} className="flex flex-col justify-between overflow-hidden rounded-xl border border-line bg-white shadow-sm">
              <div className="relative h-28 bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.url} alt={f.keterangan || `Foto ${i + 1}`} className="h-full w-full object-cover" />
                {f.jenis === 'baru' && <span className="absolute left-1.5 top-1.5 rounded bg-sun px-2 py-0.5 text-[9px] font-extrabold text-ink shadow-sm">Baru</span>}
                <button type="button" disabled={nonaktif} onClick={() => keluarkan(i)} aria-label={`Hapus foto ${i + 1}`} title="Hapus foto" className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink/80 text-white transition hover:bg-coral disabled:opacity-60">
                  <Trash2 className="h-3 w-3" aria-hidden />
                </button>
              </div>
              <div className="space-y-1.5 border-t border-line/60 bg-cream/30 p-2">
                <input
                  type="text"
                  value={f.keterangan}
                  maxLength={MAKS_KETERANGAN_FOTO}
                  onChange={(e) => ubahKeterangan(i, e.target.value)}
                  aria-label={`Keterangan foto ${i + 1}`}
                  placeholder="Keterangan foto"
                  className="w-full rounded border border-line bg-white px-2 py-1 text-[11px] text-ink focus:border-magenta focus:outline-none"
                />
                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-mono text-[10px] text-ink-muted">#{i + 1}</span>
                  <div className="flex gap-1">
                    <button type="button" disabled={nonaktif || i === 0} onClick={() => ubah(geser(item, i, -1))} aria-label={`Geser foto ${i + 1} ke depan`} title="Geser ke depan" className="flex h-6 w-6 items-center justify-center rounded border border-line bg-white text-ink transition hover:border-magenta hover:text-magenta disabled:opacity-40">
                      <ArrowLeft className="h-3 w-3" aria-hidden />
                    </button>
                    <button type="button" disabled={nonaktif || i === item.length - 1} onClick={() => ubah(geser(item, i, 1))} aria-label={`Geser foto ${i + 1} ke belakang`} title="Geser ke belakang" className="flex h-6 w-6 items-center justify-center rounded border border-line bg-white text-ink transition hover:border-magenta hover:text-magenta disabled:opacity-40">
                      <ArrowRight className="h-3 w-3" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
