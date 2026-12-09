'use client';

import { Save, UserRound } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '@/lib/api';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { ubahProfil } from '../api';
import { KartuAkun } from './kartu';

export function FormProfil({ nama: namaAwal, email, peran }: { nama: string; email: string; peran: string }) {
  const [nama, setNama] = useState(namaAwal);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [galatNama, setGalatNama] = useState<string | undefined>();
  const [ok, setOk] = useState(false);

  const berubah = nama.trim() !== namaAwal;

  async function simpan(ev: React.FormEvent) {
    ev.preventDefault();
    if (!berubah || memuat) return;
    setMemuat(true);
    setGalat(null);
    setGalatNama(undefined);
    setOk(false);
    try {
      await ubahProfil(nama.trim());
      setOk(true);
      // Nama tampil di sidebar yang dirender server: muat ulang agar ikut berubah.
      window.location.reload();
    } catch (e) {
      if (e instanceof ApiError && e.status === 422 && e.errors.nama) setGalatNama(e.errors.nama[0]);
      else setGalat(pesanSesi(e));
    } finally {
      setMemuat(false);
    }
  }

  return (
    <KartuAkun ikon={UserRound} judul="Profil" deskripsi="Nama tampil di panel dan catatan audit. Email dan peran hanya bisa diubah oleh Super Admin.">
      <form onSubmit={simpan} className="grid gap-4 sm:grid-cols-2" noValidate>
        <div className="sm:col-span-2">
          <Medan id="nama" label="Nama Lengkap" galat={galatNama}>
            {(kelas, id) => <input id={id} value={nama} onChange={(e) => setNama(e.target.value)} maxLength={100} autoComplete="name" disabled={memuat} className={kelas} />}
          </Medan>
        </div>
        <Medan id="email-profil" label="Email">
          {(kelas, id) => <input id={id} value={email} readOnly className={`${kelas} text-ink-muted`} />}
        </Medan>
        <Medan id="peran-profil" label="Peran">
          {(kelas, id) => <input id={id} value={peran} readOnly className={`${kelas} text-ink-muted`} />}
        </Medan>
        <div className="flex flex-col gap-3 sm:col-span-2">
          {galat && <KotakGalat>{galat}</KotakGalat>}
          {ok && <KotakSukses>Profil diperbarui.</KotakSukses>}
          <Tombol type="submit" ikon={Save} memuat={memuat} disabled={!berubah || nama.trim().length < 2} className="self-start">
            Simpan Profil
          </Tombol>
        </div>
      </form>
    </KartuAkun>
  );
}
