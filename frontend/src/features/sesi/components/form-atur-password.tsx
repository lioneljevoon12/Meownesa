'use client';

import { ArrowLeft, Lock, ShieldCheck, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ApiError } from '@/lib/api';
import { InputPassword, KotakGalat, KotakSukses, Medan, passwordSah, SyaratPassword, Tombol } from '@/components/form-ui';
import { aktifkanAkun, pesanSesi, resetPassword } from '../api';

interface Props {
  mode: 'aktivasi' | 'reset';
}

const TEKS = {
  aktivasi: { tombol: 'Aktifkan Akun', gagalToken: 'Tautan aktivasi tidak lengkap. Buka tautan dari email undangan Anda, atau minta pengurus mengirim ulang.' },
  reset: { tombol: 'Simpan Password Baru', gagalToken: 'Tautan reset tidak lengkap. Buka tautan dari email Anda, atau minta tautan baru lewat "Lupa password".' },
};

/**
 * Atur password dari tautan email (aktivasi akun baru atau reset). Email dan token dibaca dari URL lalu LANGSUNG dihapus
 * dari alamat peramban (riwayat, tangkapan layar, dan header Referer tidak menyimpannya); halaman juga tanpa Referer.
 */
export function FormAturPassword({ mode }: Props) {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [siap, setSiap] = useState(false);
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatToken, setGalatToken] = useState(false);
  const [galatField, setGalatField] = useState<Record<string, string[]>>({});
  const [selesai, setSelesai] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // Hanya menimpa bila ada: Strict Mode (dev) menjalankan efek dua kali dan yang kedua melihat URL yang sudah bersih.
    if (p.get('email')) setEmail(p.get('email') as string);
    if (p.get('token')) setToken(p.get('token') as string);
    setSiap(true);
    window.history.replaceState(null, '', window.location.pathname);
  }, []);

  const kurang = siap && (!email || !token);
  const cocok = password === konfirmasi;
  const bisaKirim = passwordSah(password) && cocok && password.toLowerCase() !== email.toLowerCase() && !memuat;

  async function kirim(ev: React.FormEvent) {
    ev.preventDefault();
    if (!bisaKirim) return;
    setMemuat(true);
    setGalat(null);
    setGalatToken(false);
    setGalatField({});
    try {
      const aksi = mode === 'aktivasi' ? aktifkanAkun : resetPassword;
      const r = await aksi({ email, token, password, password_confirmation: konfirmasi });
      setSelesai(r.message ?? 'Password berhasil disimpan. Silakan masuk.');
      setPassword('');
      setKonfirmasi('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 422) {
        setGalatField(e.errors);
        if (e.errors.token) setGalatToken(true);
        else setGalat(e.message);
      } else {
        setGalat(pesanSesi(e));
      }
    } finally {
      setMemuat(false);
    }
  }

  if (selesai) {
    return (
      <div className="flex flex-col gap-4">
        <KotakSukses>{selesai}</KotakSukses>
        <Link href="/masuk" className="flex items-center justify-center gap-2 rounded-xl bg-magenta px-4 py-3 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  if (kurang || galatToken) {
    return (
      <div className="flex flex-col gap-4">
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs text-ink">
          <TriangleAlert className="mt-px h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
          <span>{galatToken ? (galatField.token?.[0] ?? TEKS[mode].gagalToken) : TEKS[mode].gagalToken}</span>
        </div>
        <Link
          href={mode === 'reset' ? '/lupa-password' : '/masuk'}
          className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden /> {mode === 'reset' ? 'Minta tautan baru' : 'Ke halaman masuk'}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4" noValidate>
      <Medan id="email" label="Email Akun">
        {(kelas, id) => <input id={id} value={email} readOnly tabIndex={-1} autoComplete="username" className={`${kelas} px-3.5 text-ink-muted`} />}
      </Medan>

      <Medan id="password" label="Password Baru" ikon={Lock} galat={galatField.password?.[0]}>
        {(kelas, id) => <InputPassword id={id} value={password} onChange={setPassword} autoComplete="new-password" kelas={kelas} galat={!!galatField.password} disabled={memuat} />}
      </Medan>
      <SyaratPassword password={password} lainnya={[email]} />

      <Medan id="konfirmasi" label="Ulangi Password" ikon={ShieldCheck} galat={konfirmasi && !cocok ? 'Konfirmasi password tidak sama.' : undefined}>
        {(kelas, id) => <InputPassword id={id} value={konfirmasi} onChange={setKonfirmasi} autoComplete="new-password" kelas={kelas} galat={!!konfirmasi && !cocok} disabled={memuat} />}
      </Medan>

      {galat && <KotakGalat>{galat}</KotakGalat>}

      <Tombol type="submit" memuat={memuat} disabled={!bisaKirim} className="mt-2">
        {TEKS[mode].tombol}
      </Tombol>
    </form>
  );
}
