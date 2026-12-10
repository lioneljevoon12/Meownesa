'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { JejakKaki } from './memuat-kucing';

/** Lama minimal indikator tampil, supaya perpindahan secepat apa pun tetap terlihat memuat. */
const MINIMAL_MS = 700;
/** Pengaman: indikator tidak boleh menggantung bila navigasi tidak pernah selesai. */
const MAKSIMAL_MS = 12000;

/**
 * Indikator navigasi seluruh aplikasi: muncul saat tautan internal diklik, tombol mundur ditekan, atau URL berganti lewat
 * router (filter, paginasi), dan bertahan minimal {@link MINIMAL_MS} ms. Berbeda dengan loading.tsx yang hanya tampil
 * bila halaman benar-benar menunda render.
 */
export function IndikatorNavigasi() {
  const path = usePathname();
  const query = useSearchParams().toString();
  const [tampil, setTampil] = useState(false);
  const mulaiPada = useRef(0);
  const sembunyi = useRef<ReturnType<typeof setTimeout>>(undefined);
  const aman = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mulai = useCallback(() => {
    if (mulaiPada.current === 0) mulaiPada.current = Date.now();
    clearTimeout(sembunyi.current);
    clearTimeout(aman.current);
    aman.current = setTimeout(() => {
      mulaiPada.current = 0;
      setTampil(false);
    }, MAKSIMAL_MS);
    setTampil(true);
  }, []);

  // URL sudah berganti: sembunyikan setelah lama minimal terpenuhi.
  useEffect(() => {
    if (mulaiPada.current === 0) return;
    const sisa = Math.max(0, MINIMAL_MS - (Date.now() - mulaiPada.current));
    clearTimeout(aman.current);
    sembunyi.current = setTimeout(() => {
      mulaiPada.current = 0;
      setTampil(false);
    }, sisa);
    return () => clearTimeout(sembunyi.current);
  }, [path, query]);

  useEffect(() => {
    const klik = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      mulai();
    };
    const asli = history.pushState.bind(history);
    history.pushState = (...args: Parameters<History['pushState']>) => {
      // Next.js memanggil pushState di dalam useInsertionEffect, tempat setState dilarang: tunda sampai fase itu selesai.
      setTimeout(mulai, 0);
      return asli(...args);
    };
    document.addEventListener('click', klik, true);
    window.addEventListener('popstate', mulai);
    return () => {
      document.removeEventListener('click', klik, true);
      window.removeEventListener('popstate', mulai);
      history.pushState = asli;
    };
  }, [mulai]);

  if (!tampil) return null;

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex justify-center print:hidden">
      <div className="flex items-center gap-3 rounded-full border border-line bg-white/95 px-4 py-2 shadow-lg backdrop-blur">
        <JejakKaki ukuran="h-4 w-4" jarak="gap-1.5" naik="-translate-y-1" />
        <span className="text-[11px] font-bold text-ink">Memuat</span>
      </div>
    </div>
  );
}
