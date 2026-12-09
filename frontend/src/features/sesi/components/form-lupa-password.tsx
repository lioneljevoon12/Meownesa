'use client';

import { ArrowLeft, Mail, Send } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { lupaPassword, pesanSesi } from '../api';

/** Minta tautan reset. Respons backend selalu sama (tidak membocorkan apakah email terdaftar), jadi pesan sukses pun netral. */
export function FormLupaPassword() {
  const [email, setEmail] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [terkirim, setTerkirim] = useState<string | null>(null);

  async function kirim(ev: React.FormEvent) {
    ev.preventDefault();
    if (memuat) return;
    setMemuat(true);
    setGalat(null);
    try {
      const r = await lupaPassword(email.trim());
      setTerkirim(r.message ?? 'Jika email itu terdaftar, tautan reset sudah dikirim.');
    } catch (e) {
      setGalat(pesanSesi(e));
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
      {terkirim ? (
        <KotakSukses>{terkirim}</KotakSukses>
      ) : (
        <>
          <Medan id="email" label="Email Akun" ikon={Mail} petunjuk="Tautan berlaku 60 menit dan hanya bisa dipakai sekali.">
            {(kelas, id) => (
              <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required maxLength={150} placeholder="nama@jagasatwa.unesa.ac.id" disabled={memuat} className={kelas} />
            )}
          </Medan>
          {galat && <KotakGalat>{galat}</KotakGalat>}
          <Tombol type="submit" ikon={Send} memuat={memuat} disabled={!email.trim()}>
            Kirim Tautan Reset
          </Tombol>
        </>
      )}
      <Link href="/masuk" className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-ink-muted hover:text-ink">
        <ArrowLeft className="h-3 w-3" aria-hidden /> Kembali ke halaman masuk
      </Link>
    </form>
  );
}
