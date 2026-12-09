import { Cat } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';

export default function KucingTidakAda() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <StatePanel
        icon={Cat}
        judul="Kucing tidak ditemukan"
        aksi={
          <Link href="/kucing" className="inline-flex h-10 items-center rounded-full bg-magenta px-5 text-sm font-semibold text-white transition hover:bg-magenta-dark">
            Lihat semua kucing
          </Link>
        }
      >
        Datanya mungkin sudah dihapus atau alamatnya keliru.
      </StatePanel>
    </div>
  );
}
