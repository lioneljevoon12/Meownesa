'use client';

import { Check, Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';

/** Menyalin alamat halaman ini ke papan klip. */
export function SalinTautan() {
  const [berhasil, setBerhasil] = useState(false);

  async function salin() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setBerhasil(true);
      setTimeout(() => setBerhasil(false), 2000);
    } catch {
      // Papan klip tidak tersedia; pengguna masih bisa menyalin dari bilah alamat.
    }
  }

  return (
    <button
      type="button"
      onClick={salin}
      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
        berhasil ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-line bg-cream/50 hover:border-magenta hover:text-magenta'
      }`}
    >
      {berhasil ? <Check className="h-3.5 w-3.5" aria-hidden /> : <LinkIcon className="h-3.5 w-3.5" aria-hidden />}
      <span aria-live="polite">{berhasil ? 'Tautan Disalin!' : 'Salin Tautan'}</span>
    </button>
  );
}
