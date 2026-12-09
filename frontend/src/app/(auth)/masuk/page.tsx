import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { berandaPeran, lanjutAman } from '@/lib/peran';
import { profilSaya } from '@/lib/sesi';
import { FormMasuk } from '@/features/sesi/components/form-masuk';
import { KartuAuth } from '@/features/sesi/components/kartu-auth';

export const metadata: Metadata = {
  title: 'Masuk',
  // Jalur staf tidak untuk mesin pencari; header X-Robots-Tag di next.config.ts menegaskannya.
  robots: { index: false, follow: false },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const satu = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function HalamanMasuk({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const lanjut = lanjutAman(satu(sp.lanjut));

  // Sudah masuk dan sesinya sah: langsung ke beranda perannya, tidak perlu mengisi form lagi.
  const profil = await profilSaya();
  if (profil) redirect(lanjut ?? berandaPeran(profil.role));

  return (
    <KartuAuth lencana="Akun Jaga Satwa" judul="Masuk ke Dashboard" deskripsi="Gunakan akun resmi pengurus atau adopter untuk mengelola data dan memantau kucing Anda.">
      <FormMasuk lanjut={lanjut} berakhir={satu(sp.alasan) === 'berakhir'} />
    </KartuAuth>
  );
}
