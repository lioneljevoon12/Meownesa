import { BookX } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';

export default function ArtikelTidakAda() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <StatePanel
        icon={BookX}
        judul="Artikel tidak ditemukan"
        aksi={
          <Link href="/artikel" className="inline-flex h-10 items-center rounded-full bg-magenta px-5 text-sm font-semibold text-white transition hover:bg-magenta-dark">
            Lihat semua artikel
          </Link>
        }
      >
        Artikelnya belum terbit, sudah diarsipkan, atau alamatnya keliru.
      </StatePanel>
    </div>
  );
}
