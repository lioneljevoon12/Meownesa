import type { Metadata } from 'next';
import { FormAturPassword } from '@/features/sesi/components/form-atur-password';
import { KartuAuth } from '@/features/sesi/components/kartu-auth';

// Tautan email membawa token di URL: jangan bocor lewat header Referer atau mesin pencari.
export const metadata: Metadata = { title: 'Atur Ulang Password', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function HalamanResetPassword() {
  return (
    <KartuAuth lencana="Pemulihan Akun" judul="Atur Ulang Password" deskripsi="Buat password baru. Semua sesi login lama akan dikeluarkan.">
      <FormAturPassword mode="reset" />
    </KartuAuth>
  );
}
