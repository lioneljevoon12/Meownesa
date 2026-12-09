import type { Metadata } from 'next';
import { FormLupaPassword } from '@/features/sesi/components/form-lupa-password';
import { KartuAuth } from '@/features/sesi/components/kartu-auth';

export const metadata: Metadata = { title: 'Lupa Password', robots: { index: false, follow: false } };

export default function HalamanLupaPassword() {
  return (
    <KartuAuth lencana="Pemulihan Akun" judul="Lupa Password" deskripsi="Masukkan email akun Anda. Kami kirim tautan untuk mengatur ulang password.">
      <FormLupaPassword />
    </KartuAuth>
  );
}
