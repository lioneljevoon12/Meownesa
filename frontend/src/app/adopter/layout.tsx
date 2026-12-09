import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { berandaPeran } from '@/lib/peran';
import { bacaSesi, profilSaya } from '@/lib/sesi';
import { SesiProvider } from '@/features/sesi/sesi-provider';

export const metadata: Metadata = {
  title: { default: 'Area Adopter', template: '%s | Adopter MeowNesa' },
  robots: { index: false, follow: false },
};

/** Area adopter: hanya akun ber-peran adopter. Peran lain dikembalikan ke panelnya sendiri. */
export default async function LayoutAdopter({ children }: { children: React.ReactNode }) {
  const profil = await profilSaya();
  if (!profil) redirect('/sesi/berakhir');
  if (profil.role !== 'adopter') redirect(berandaPeran(profil.role));

  const sesi = await bacaSesi();

  return (
    <SesiProvider profil={profil} kedaluwarsaAwal={sesi?.kedaluwarsa ?? null}>
      {children}
    </SesiProvider>
  );
}
