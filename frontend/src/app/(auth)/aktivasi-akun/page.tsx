import type { Metadata } from 'next';
import { FormAturPassword } from '@/features/sesi/components/form-atur-password';
import { KartuAuth } from '@/features/sesi/components/kartu-auth';

// Tautan email membawa token di URL: jangan bocor lewat header Referer atau mesin pencari.
export const metadata: Metadata = { title: 'Aktivasi Akun', robots: { index: false, follow: false }, referrer: 'no-referrer' };

/** Alamat ini dipakai backend pada tautan email undangan/serah terima (`/aktivasi-akun?email=&token=`). */
export default function HalamanAktivasi() {
  return (
    <KartuAuth lencana="Akun Baru" judul="Aktivasi Akun" deskripsi="Atur password untuk mengaktifkan akun MeowNesa Anda.">
      <FormAturPassword mode="aktivasi" />
    </KartuAuth>
  );
}
