'use client';

import { Check, Copy, HeartHandshake, Search, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface Props {
  namaKucing: string;
  nomor: string;
  kode: string;
  gagalUnggah: string[];
}

/** Layar sukses (mengikuti modal prototipe): satu-satunya tempat kode tracking ditampilkan. */
export function SuksesPengajuan({ namaKucing, nomor, kode, gagalUnggah }: Props) {
  const [tersalin, setTersalin] = useState(false);
  const judul = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    judul.current?.focus();
    // Kode tidak bisa ditampilkan ulang, jadi cegah halaman tertutup tanpa sengaja.
    const jaga = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', jaga);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('beforeunload', jaga);
      document.body.style.overflow = overflow;
    };
  }, []);

  async function salin() {
    try {
      await navigator.clipboard.writeText(`Nomor Pengajuan: ${nomor}\nKode Tracking: ${kode}\nKucing: ${namaKucing}`);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      // Papan klip tidak tersedia; kode tetap terlihat di layar untuk dicatat manual.
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="judul-sukses">
      <div className="relative my-auto flex w-full max-w-lg flex-col gap-5 rounded-3xl border border-line bg-white p-6 text-center shadow-2xl sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-sm">
          <HeartHandshake className="h-8 w-8" aria-hidden />
        </div>

        <div>
          <span className="block text-xs font-bold uppercase tracking-wider text-emerald-600">Berhasil Dikirim</span>
          <h3 id="judul-sukses" ref={judul} tabIndex={-1} className="mt-1 font-display text-2xl font-extrabold text-ink outline-none">
            Pengajuan Adopsi Telah Diterima!
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Terima kasih telah mengajukan adopsi anabul <strong className="text-magenta">{namaKucing}</strong>. Simpan Nomor Pengajuan &amp; Kode Tracking di bawah untuk memantau proses screening:
          </p>
        </div>

        <div className="flex flex-col gap-2.5 rounded-2xl border-2 border-dashed border-magenta/30 bg-cream p-4">
          <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
            <span className="text-xs font-semibold text-ink-muted">Nomor Pengajuan:</span>
            <span className="font-mono text-sm font-extrabold text-magenta">{nomor}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-ink-muted">Kode Tracking:</span>
            <span className="rounded-md bg-sun/40 px-2.5 py-0.5 font-mono text-sm font-extrabold text-ink">{kode}</span>
          </div>
        </div>

        <p className="flex items-start gap-2 rounded-xl border border-sun bg-sun/15 p-3 text-left text-[11px] leading-relaxed text-ink">
          <TriangleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
          <span>Kode tracking hanya ditampilkan sekali ini dan menjadi satu-satunya kunci untuk melihat atau menarik pengajuan Anda. Salin atau catat sekarang.</span>
        </p>

        {gagalUnggah.length > 0 && (
          <p role="alert" className="rounded-xl border border-coral/40 bg-coral-light p-3 text-left text-[11px] leading-relaxed text-ink">
            Pengajuan tersimpan, tetapi {gagalUnggah.length} foto rumah belum terunggah ({gagalUnggah.join(', ')}). Anda bisa menambahkannya lagi dari halaman pelacakan.
          </p>
        )}

        <div className="flex flex-col gap-2.5 pt-2">
          <button
            type="button"
            onClick={salin}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-bold transition ${
              tersalin ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-line bg-cream/40 text-ink hover:border-magenta hover:text-magenta'
            }`}
          >
            {tersalin ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            <span aria-live="polite">{tersalin ? 'Nomor & Kode Berhasil Disalin!' : 'Salin Nomor & Kode Tracking'}</span>
          </button>

          {/* Kode di hash (#) agar tidak ikut terkirim ke server sebagai bagian dari URL halaman. */}
          <Link
            href={`/adopsi/lacak#nomor=${encodeURIComponent(nomor)}&kode=${encodeURIComponent(kode)}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-magenta py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark"
          >
            <Search className="h-3.5 w-3.5" aria-hidden />
            <span>Lacak Status Pengajuan Sekarang</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
