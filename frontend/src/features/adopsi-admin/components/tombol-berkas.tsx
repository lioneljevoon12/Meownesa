'use client';

import { CircleAlert, Eye, FileText, Image as IkonGambar, Printer } from 'lucide-react';
import { useState } from 'react';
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
 * Membuka berkas pribadi lewat permintaan berotorisasi (bukan tautan publik). Gambar dan lembar BAST dibuka di tab baru;
 * PDF dan berkas lain diunduh, sama seperti sikap backend yang tidak membuka PDF pihak luar di peramban.
 */
const IKON = { lihat: Eye, dokumen: FileText, gambar: IkonGambar, cetak: Printer } as const;

export function TombolBerkas({ path, label, ikon, kelas }: Props) {
  const Ikon = IKON[ikon];
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function buka() {
    setMemuat(true);
    setGalat(null);
    // Tab dibuka sebelum menunggu respons agar tidak diblokir sebagai popup.
    const tab = window.open('about:blank', '_blank');
    try {
      const { blob: asli, nama } = await ambilBerkas(path);
      let blob = asli;
      if (ikon === 'cetak' && asli.type.startsWith('text/html')) {
        // Lembar BAST langsung membuka dialog cetak; tata letak A4-nya sudah diatur CSS cetak dari backend.
        const html = (await asli.text()).replace('</body>', '<script>addEventListener("load",function(){setTimeout(function(){print()},300)})</script></body>');
        blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      }
      const url = URL.createObjectURL(blob);
      const tampil = blob.type.startsWith('image/') || blob.type.startsWith('text/html');

      if (tampil && tab) {
        tab.location.href = url;
      } else {
        tab?.close();
        const a = document.createElement('a');
        a.href = url;
        a.download = nama ?? 'berkas';
        a.click();
      }
      setTimeout(() => URL.revokeObjectURL(url), 5 * 60 * 1000);
    } catch (e) {
      tab?.close();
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
    </span>
  );
}
