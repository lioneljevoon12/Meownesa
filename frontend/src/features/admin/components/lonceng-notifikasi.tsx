'use client';

import { Bell } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { get } from '@/lib/api';
import type { MetaNotifikasi, Notifikasi } from '@/features/notifikasi/types';

const SEGARKAN_MS = 2 * 60 * 1000;

/**
 * Lonceng di bilah atas: jumlah notifikasi yang menunggu tindakan (WhatsApp belum dikirim, email menunggu atau gagal).
 * Dihitung dari meta histori notifikasi, disegarkan tiap beberapa menit selagi tab terlihat dan setiap pindah halaman.
 * Hanya untuk admin: Super Admin tidak punya akses ke notifikasi operasional.
 */
export function LoncengNotifikasi() {
  const path = usePathname();
  const [perlu, setPerlu] = useState<number | null>(null);

  useEffect(() => {
    let batal = false;

    async function muat() {
      if (document.visibilityState === 'hidden') return;
      try {
        const r = await get<Notifikasi[], MetaNotifikasi>('admin/notifikasi', { per_page: 1 }, { sesi: true });
        const j = r.meta?.jumlah_per_status;
        if (!batal && j) setPerlu(j.PENDING + j.GAGAL);
      } catch {
        // Lonceng hanyalah petunjuk; kegagalan memuatnya tidak perlu mengganggu pengguna.
      }
    }

    muat();
    const t = setInterval(muat, SEGARKAN_MS);
    return () => {
      batal = true;
      clearInterval(t);
    };
  }, [path]);

  const ada = (perlu ?? 0) > 0;

  return (
    <Link
      href="/admin/notifikasi"
      aria-label={ada ? `Notifikasi: ${perlu} menunggu tindakan` : 'Notifikasi'}
      className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink-light transition hover:bg-cream hover:text-magenta"
    >
      <Bell className="h-5 w-5" aria-hidden />
      {ada && (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-[10px] font-bold text-white shadow-sm">
          {perlu! > 99 ? '99+' : perlu}
        </span>
      )}
    </Link>
  );
}
