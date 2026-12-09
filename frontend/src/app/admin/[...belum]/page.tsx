import type { Metadata } from 'next';
import { Construction } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { berandaPeran, bolehMembuka } from '@/lib/peran';
import { wajibPeran } from '@/lib/sesi';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: 'Segera Hadir' };

/**
 * Halaman admin yang belum dibangun (milestone berikutnya). Peran yang tidak berhak atas alamat ini tetap diarahkan
 * pergi, supaya kerangka tidak membocorkan menu yang bukan miliknya.
 */
export default async function HalamanBelumAda({ params }: { params: Promise<{ belum: string[] }> }) {
  const { belum } = await params;
  const profil = await wajibPeran(['admin', 'superadmin']);
  const path = `/admin/${belum.join('/')}`;

  if (!bolehMembuka(profil.role, path)) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <StatePanel
        icon={Construction}
        judul="Halaman ini belum tersedia"
        aksi={<Link href={berandaPeran(profil.role)} className="rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-magenta-dark">Kembali ke Beranda Panel</Link>}
      >
        Fitur ini dibangun pada tahap berikutnya.
      </StatePanel>
    </div>
  );
}
