'use client';

import { Lock } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '@/lib/api';
import { InputPassword, KotakGalat, KotakSukses, Medan, passwordSah, SyaratPassword, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { ubahPassword } from '../api';
import { KartuAkun } from './kartu';

export function FormUbahPassword({ email }: { email: string }) {
  const [lama, setLama] = useState('');
  const [baru, setBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatField, setGalatField] = useState<Record<string, string[]>>({});
  const [ok, setOk] = useState<string | null>(null);

  const cocok = baru === konfirmasi;
  const bisa = !!lama && passwordSah(baru) && cocok && baru !== lama && baru.toLowerCase() !== email.toLowerCase() && !memuat;

  async function simpan(ev: React.FormEvent) {
    ev.preventDefault();
    if (!bisa) return;
    setMemuat(true);
    setGalat(null);
    setGalatField({});
    setOk(null);
    try {
      const r = await ubahPassword({ password_lama: lama, password: baru, password_confirmation: konfirmasi });
      setOk(r.message ?? 'Password berhasil diubah.');
      setLama('');
      setBaru('');
      setKonfirmasi('');
    } catch (e) {
      if (e instanceof ApiError && e.status === 422) {
        setGalatField(e.errors);
        if (!Object.keys(e.errors).length) setGalat(e.message);
      } else setGalat(pesanSesi(e));
    } finally {
      setMemuat(false);
    }
  }

  return (
    <KartuAkun ikon={Lock} judul="Ubah Password" deskripsi="Setelah diganti, sesi login di perangkat lain otomatis dikeluarkan. Sesi ini tetap aktif.">
      <form onSubmit={simpan} className="flex max-w-md flex-col gap-4" noValidate>
        <input type="text" value={email} autoComplete="username" readOnly hidden aria-hidden tabIndex={-1} />
        <Medan id="pw-lama" label="Password Saat Ini" galat={galatField.password_lama?.[0]}>
          {(kelas, id) => <InputPassword id={id} value={lama} onChange={setLama} autoComplete="current-password" kelas={kelas} galat={!!galatField.password_lama} disabled={memuat} />}
        </Medan>
        <Medan id="pw-baru" label="Password Baru" galat={galatField.password?.[0]}>
          {(kelas, id) => <InputPassword id={id} value={baru} onChange={setBaru} autoComplete="new-password" kelas={kelas} galat={!!galatField.password} disabled={memuat} />}
        </Medan>
        <SyaratPassword password={baru} lainnya={[email, lama]} />
        <Medan id="pw-konfirmasi" label="Ulangi Password Baru" galat={konfirmasi && !cocok ? 'Konfirmasi password tidak sama.' : undefined}>
          {(kelas, id) => <InputPassword id={id} value={konfirmasi} onChange={setKonfirmasi} autoComplete="new-password" kelas={kelas} galat={!!konfirmasi && !cocok} disabled={memuat} />}
        </Medan>
        {galat && <KotakGalat>{galat}</KotakGalat>}
        {ok && <KotakSukses>{ok}</KotakSukses>}
        <Tombol type="submit" memuat={memuat} disabled={!bisa} className="self-start">
          Ubah Password
        </Tombol>
      </form>
    </KartuAkun>
  );
}
