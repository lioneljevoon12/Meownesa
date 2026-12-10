'use client';

import { ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { StatePanel } from '@/components/state-panel';

/**
 * Batas galat untuk halaman yang gagal dirender (mis. backend tidak menjawab). Tanpa ini, pengunjung melihat layar
 * galat bawaan Next.js. `reset` mencoba merender ulang bagian yang gagal tanpa memuat ulang seluruh halaman.
 */
export default function Galat({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Pesan galat tidak ditampilkan ke pengunjung (bisa memuat detail server); `digest` cukup untuk dicocokkan dengan log server.
    console.error('Halaman gagal dimuat', error.digest ?? '');
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center p-6 pt-16">
      <StatePanel
        icon={ServerCrash}
        judul="Halaman tidak dapat dimuat"
        aksi={
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={reset} className="rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-magenta-dark">Coba lagi</button>
            <Link href="/admin" className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-cream">Ke Dasbor</Link>
          </div>
        }
      >
        Terjadi gangguan di server kami. Data Anda aman. Coba lagi sebentar lagi.
      </StatePanel>
    </div>
  );
}
