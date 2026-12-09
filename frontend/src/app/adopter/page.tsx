import type { Metadata } from 'next';
import { Cat } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { TombolKeluar } from '@/features/sesi/components/tombol-keluar';
import { profilSaya } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Beranda' };

/** Beranda adopter sementara: dashboard laporan dan pemantauan menyusul pada tahap adopter. */
export default async function BerandaAdopter() {
  const profil = await profilSaya();

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-1 flex-col justify-center gap-4 p-6">
      <StatePanel
        icon={Cat}
        judul={`Halo, ${profil?.nama.split(' ')[0] ?? 'Adopter'}`}
        aksi={
          <div className="flex items-center gap-3">
            <Link href="/" className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink hover:bg-cream">Ke Website Publik</Link>
            <TombolKeluar />
          </div>
        }
      >
        Laporan pemantauan dan riwayat adopsi Anda akan tampil di sini.
      </StatePanel>
    </div>
  );
}
