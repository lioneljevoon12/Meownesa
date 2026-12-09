'use client';

import { ArrowLeft, Info, KeyRound, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { berandaPeran, bolehMembuka } from '@/lib/peran';
import { InputPassword, KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { masuk, pesanSesi, verifikasi, type HasilMasuk } from '../api';

interface Props {
  lanjut: string | null;
  berakhir: boolean;
}

/**
 * Masuk dua langkah. Langkah 1: email dan password. Bila akun memakai 2FA, langkah 2 meminta kode 6 digit dari aplikasi
 * autentikator (atau salah satu kode cadangan). Cookie sesi ditulis server; di sini tidak ada token sama sekali.
 */
export function FormMasuk({ lanjut, berakhir }: Props) {
  const router = useRouter();
  const [langkah, setLangkah] = useState<'kredensial' | 'kode'>('kredensial');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kode, setKode] = useState('');
  const [tantangan, setTantangan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [tunggu, setTunggu] = useState(0);
  const kodeRef = useRef<HTMLInputElement>(null);

  // Hitung mundur setelah kena batas laju (429): tombol aktif lagi tepat saat boleh mencoba.
  useEffect(() => {
    if (tunggu <= 0) return;
    const t = setTimeout(() => setTunggu((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [tunggu]);

  useEffect(() => {
    if (langkah === 'kode') kodeRef.current?.focus();
  }, [langkah]);

  function selesai(h: HasilMasuk) {
    const user = h.user;
    if (!user) return;
    const tujuan = lanjut && bolehMembuka(user.role, lanjut.split('?')[0]) ? lanjut : berandaPeran(user.role);
    router.replace(tujuan);
    router.refresh();
  }

  function tanganiGalat(e: unknown) {
    setGalat(pesanSesi(e));
    if (e instanceof ApiError && e.status === 429) setTunggu(e.retryAfter ?? 30);
  }

  async function kirimKredensial(ev: React.FormEvent) {
    ev.preventDefault();
    if (memuat || tunggu > 0) return;
    setMemuat(true);
    setGalat(null);
    try {
      const h = await masuk(email, password);
      if (h.perlu_2fa && h.tantangan) {
        setTantangan(h.tantangan);
        setKode('');
        setLangkah('kode');
      } else {
        setPassword('');
        selesai(h);
      }
    } catch (e) {
      tanganiGalat(e);
    } finally {
      setMemuat(false);
    }
  }

  async function kirimKode(ev: React.FormEvent) {
    ev.preventDefault();
    if (memuat || tunggu > 0) return;
    setMemuat(true);
    setGalat(null);
    try {
      const h = await verifikasi(tantangan, kode);
      setPassword('');
      selesai(h);
    } catch (e) {
      tanganiGalat(e);
      // Tantangan hangus (kedaluwarsa atau terlalu banyak salah): ulangi dari password.
      if (e instanceof ApiError && e.status === 401 && /login ulang|tidak valid/i.test(e.message)) {
        setLangkah('kredensial');
        setPassword('');
      }
    } finally {
      setMemuat(false);
    }
  }

  const tombolTeks = tunggu > 0 ? `Coba lagi dalam ${tunggu} detik` : null;

  if (langkah === 'kode') {
    return (
      <form onSubmit={kirimKode} className="flex flex-col gap-4" noValidate>
        <div className="flex items-start gap-2.5 rounded-xl border border-magenta/20 bg-magenta-50 p-3 text-xs text-ink-light">
          <ShieldCheck className="mt-px h-4 w-4 flex-shrink-0 text-magenta" aria-hidden />
          <span>Buka aplikasi autentikator Anda, lalu masukkan kode 6 digit untuk <strong>{email}</strong>. Kehilangan perangkat? Pakai salah satu kode cadangan.</span>
        </div>

        <Medan id="kode" label="Kode Verifikasi" ikon={KeyRound}>
          {(kelas, id) => (
            <input
              ref={kodeRef}
              id={id}
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              inputMode="text"
              autoComplete="one-time-code"
              maxLength={20}
              placeholder="123456"
              disabled={memuat}
              className={`${kelas} font-mono tracking-widest`}
            />
          )}
        </Medan>

        {galat && <KotakGalat>{galat}</KotakGalat>}

        <Tombol type="submit" ikon={LogIn} memuat={memuat} disabled={!kode.trim() || tunggu > 0}>
          {tombolTeks ?? 'Verifikasi & Masuk'}
        </Tombol>
        <button
          type="button"
          onClick={() => {
            setLangkah('kredensial');
            setGalat(null);
            setPassword('');
          }}
          className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" aria-hidden /> Kembali
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={kirimKredensial} className="flex flex-col gap-4" noValidate>
      {berakhir && !galat && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-sun bg-sun/15 p-3 text-xs font-semibold text-ink">
          <Info className="mt-px h-4 w-4 flex-shrink-0" aria-hidden />
          <span>Sesi Anda sudah berakhir. Silakan masuk kembali.</span>
        </div>
      )}

      <Medan id="email" label="Email Pengurus / Akun" ikon={UserCheck}>
        {(kelas, id) => (
          <input
            id={id}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
            maxLength={150}
            placeholder="nama@jagasatwa.unesa.ac.id"
            disabled={memuat}
            className={kelas}
          />
        )}
      </Medan>

      <Medan
        id="password"
        label="Kata Sandi"
        ikon={Lock}
        kanan={
          <Link href="/lupa-password" className="text-[10px] font-semibold text-magenta hover:underline">
            Lupa password?
          </Link>
        }
      >
        {(kelas, id) => <InputPassword id={id} value={password} onChange={setPassword} autoComplete="current-password" kelas={kelas} disabled={memuat} />}
      </Medan>

      {galat && <KotakGalat>{galat}</KotakGalat>}

      <Tombol type="submit" ikon={LogIn} memuat={memuat} disabled={!email.trim() || !password || tunggu > 0} className="mt-2">
        {tombolTeks ?? 'Masuk ke Dashboard'}
      </Tombol>
    </form>
  );
}
