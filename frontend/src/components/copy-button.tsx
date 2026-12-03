'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface Props {
  teks: string;
  label: string;
}

/** Tombol salin ke papan klip; berubah hijau selama 2 detik setelah berhasil (mengikuti prototipe). */
export function CopyButton({ teks, label }: Props) {
  const [berhasil, setBerhasil] = useState(false);

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setBerhasil(true);
      setTimeout(() => setBerhasil(false), 2000);
    } catch {
      // Papan klip tidak tersedia (mis. koneksi tidak aman); pengguna masih bisa menyalin manual.
    }
  }

  return (
    <button
      type="button"
      onClick={salin}
      className={`mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[11px] font-bold shadow-sm transition ${
        berhasil ? 'bg-emerald-50 text-emerald-700' : 'bg-white text-magenta hover:bg-magenta-50'
      }`}
    >
      {berhasil ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
      <span aria-live="polite">{berhasil ? 'Berhasil Disalin!' : label}</span>
    </button>
  );
}
