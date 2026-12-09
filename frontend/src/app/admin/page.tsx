import type { Metadata } from 'next';
import { LayoutDashboard } from 'lucide-react';
import { StatePanel } from '@/components/state-panel';
import { wajibPeran } from '@/lib/sesi';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function BerandaAdmin() {
  const profil = await wajibPeran(['admin']);

  return (
    <div className="mx-auto max-w-xl">
      <StatePanel icon={LayoutDashboard} judul={`Halo, ${profil.nama.split(' ')[0]}`}>
        Ringkasan populasi, kesehatan, dan antrean adopsi akan tampil di sini pada tahap dashboard.
      </StatePanel>
    </div>
  );
}
