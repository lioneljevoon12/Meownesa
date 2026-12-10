import type { Metadata } from 'next';
import { ServerCrash } from 'lucide-react';
import { redirect } from 'next/navigation';
import { StatePanel } from '@/components/state-panel';
import { berandaPeran } from '@/lib/peran';
import { bacaSesi, profilSaya } from '@/lib/sesi';
import { TopbarAdopter } from '@/features/portal-adopter/components/topbar-adopter';
import { SesiProvider } from '@/features/sesi/sesi-provider';

export const metadata: Metadata = {
  title: { default: 'Portal Adopter', template: '%s | Adopter MeowNesa' },
  robots: { index: false, follow: false },
};

/** Area adopter: hanya akun ber-peran adopter. Peran lain dikembalikan ke panelnya sendiri. */
export default async function LayoutAdopter({ children }: { children: React.ReactNode }) {
  const profil = await profilSaya();

  if (profil === undefined) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-1 items-center p-6">
        <StatePanel icon={ServerCrash} judul="Server tidak merespons">Portal belum bisa dimuat. Muat ulang halaman ini sebentar lagi.</StatePanel>
      </div>
    );
  }
  if (!profil) redirect('/sesi/berakhir');
  if (profil.role !== 'adopter') redirect(berandaPeran(profil.role));

  const sesi = await bacaSesi();

  return (
    <SesiProvider profil={profil} kedaluwarsaAwal={sesi?.kedaluwarsa ?? null}>
      <div className="flex min-h-screen flex-1 flex-col bg-cream">
        <TopbarAdopter />
        <main id="konten" tabIndex={-1} className="outline-none mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      </div>
    </SesiProvider>
  );
}
