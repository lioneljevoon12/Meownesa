'use client';

import { CircleAlert, Eye, FileText, Image as IkonGambar, Printer, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ambilBerkas } from '../aksi';

interface Props {
  /** Jalur API admin, mis. "admin/adopsi/3/lampiran/9". */
  path: string;
  label: string;
  /** Nama ikon, bukan komponennya: prop dari komponen server harus berupa data biasa. */
  ikon: 'lihat' | 'dokumen' | 'gambar' | 'cetak';
  kelas?: string;
}

/**
 * Membuka berkas pribadi lewat permintaan berotorisasi (bukan tautan publik). Gambar tampil di kartu pop-up (langsung
 * terbuka dengan indikator memuat, tanpa tab baru); lembar BAST dibuka di tab baru untuk dicetak; PDF dan berkas lain
 * diunduh, sama seperti sikap backend yang tidak membuka PDF pihak luar di peramban.
 */
const IKON = { lihat: Eye, dokumen: FileText, gambar: IkonGambar, cetak: Printer } as const;

export function TombolBerkas({ path, label, ikon, kelas }: Props) {
  const Ikon = IKON[ikon];
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [pratinjau, setPratinjau] = useState<{ url: string | null; nama: string } | null>(null);

  useEffect(() => {
    if (!pratinjau) return;
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pratinjau]);

  function tutup() {
    setPratinjau((p) => {
      if (p?.url) URL.revokeObjectURL(p.url);
      return null;
    });
  }

  async function buka() {
    setMemuat(true);
    setGalat(null);
    const cetak = ikon === 'cetak';
    // Tab cetak dibuka sebelum menunggu respons agar tidak diblokir sebagai popup; selain itu kartu pop-up langsung tampil.
    const tab = cetak ? window.open('about:blank', '_blank') : null;
    if (!cetak) setPratinjau({ url: null, nama: label });
    try {
      const { blob: asli, nama } = await ambilBerkas(path);
      let blob = asli;
      if (cetak && asli.type.startsWith('text/html')) {
        // Lembar BAST langsung membuka dialog cetak; tata letak A4-nya sudah diatur CSS cetak dari backend.
        const html = (await asli.text()).replace('</body>', '<script>addEventListener("load",function(){setTimeout(function(){print()},300)})</script></body>');
        blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      }
      const url = URL.createObjectURL(blob);

      if (!cetak && blob.type.startsWith('image/')) {
        setPratinjau({ url, nama: nama ?? label });
      } else if (cetak && tab && blob.type.startsWith('text/html')) {
        tab.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
      } else {
        tab?.close();
        setPratinjau(null);
        const a = document.createElement('a');
        a.href = url;
        a.download = nama ?? 'berkas';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
      }
    } catch (e) {
      tab?.close();
      setPratinjau(null);
      setGalat(e instanceof Error ? e.message : 'Berkas gagal dibuka.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={buka}
        disabled={memuat}
        className={kelas ?? 'inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-sm transition hover:border-magenta hover:text-magenta disabled:opacity-60'}
      >
        <Ikon className="h-3.5 w-3.5" aria-hidden /> {memuat ? 'Membuka' : label}
      </button>
      {galat && <span role="alert" className="flex items-center gap-1 text-[11px] font-semibold text-coral"><CircleAlert className="h-3 w-3" aria-hidden /> {galat}</span>}

      {pratinjau && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Pratinjau ${pratinjau.nama}`} onClick={tutup}>
          <div className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
              <h3 className="truncate font-display text-base font-bold text-ink">{pratinjau.nama}</h3>
              <button type="button" onClick={tutup} aria-label="Tutup" autoFocus className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <div className="flex min-h-48 items-center justify-center overflow-auto bg-cream/40 p-3">
              {pratinjau.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={pratinjau.url} alt={pratinjau.nama} className="max-h-[75vh] w-auto max-w-full rounded-xl object-contain" />
              ) : (
                <div role="status" className="flex flex-col items-center gap-2 py-10 text-xs font-semibold text-ink-muted">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-magenta border-t-transparent" aria-hidden />
                  Memuat gambar
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </span>
  );
}
