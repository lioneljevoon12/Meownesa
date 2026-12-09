import type { Metadata } from 'next';
import { Cat } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

/** 404 global (di luar kerangka publik, jadi tanpa header/footer). */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-1 flex-col justify-center p-6">
      <StatePanel
        icon={Cat}
        judul="Halaman tidak ditemukan"
        aksi={<Link href="/" className="rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-magenta-dark">Kembali ke Beranda</Link>}
      >
        Alamat yang Anda buka tidak ada atau sudah dipindahkan.
      </StatePanel>
    </div>
  );
}
