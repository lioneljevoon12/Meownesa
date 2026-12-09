'use client';

import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';

/** Memuat ulang data halaman (komponen server) tanpa kehilangan posisi, dan menampilkan kapan data diambil. */
export function TombolSegarkan({ diperbaruiPada }: { diperbaruiPada: string }) {
  const router = useRouter();
  const [sibuk, mulai] = useTransition();
  const [jam, setJam] = useState('');

  useEffect(() => {
    setJam(new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(diperbaruiPada)));
  }, [diperbaruiPada]);

  return (
    <button
      type="button"
      onClick={() => mulai(() => router.refresh())}
      disabled={sibuk}
      className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[11px] font-bold text-ink-muted shadow-sm transition hover:bg-cream disabled:opacity-60"
    >
      <RefreshCw className={`h-3.5 w-3.5 ${sibuk ? 'animate-spin' : ''}`} aria-hidden />
      <span suppressHydrationWarning>Diperbarui {jam || '–'} WIB</span>
    </button>
  );
}
