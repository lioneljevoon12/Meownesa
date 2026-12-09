import type { Metadata } from 'next';
import { LABEL_PERAN } from '@/lib/peran';
import { wajibPeran } from '@/lib/sesi';
import { DaftarSesi } from '@/features/akun/components/daftar-sesi';
import { FormProfil } from '@/features/akun/components/form-profil';
import { FormUbahPassword } from '@/features/akun/components/form-ubah-password';
import { KartuDuaLangkah } from '@/features/akun/components/kartu-dua-langkah';

export const metadata: Metadata = { title: 'Akun Saya' };

export default async function HalamanAkun() {
  const profil = await wajibPeran(['admin', 'superadmin']);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <FormProfil nama={profil.nama} email={profil.email} peran={LABEL_PERAN[profil.role]} />
      <FormUbahPassword email={profil.email} />
      <KartuDuaLangkah />
      <DaftarSesi />
    </div>
  );
}
