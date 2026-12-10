'use client';

import { Mail, UserRound, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { buatAdmin, ubahAkun } from '../aksi';
import type { UserAkun } from '../types';

interface Props {
  /** Diisi saat mengubah akun admin yang ada; kosong = undang admin baru. */
  akun?: UserAkun;
  tutup: () => void;
  /** Dipanggil setelah berhasil menyimpan perubahan (bukan setelah mengundang). */
  setelahUbah?: (a: UserAkun) => void;
}

/** Modal undang admin baru atau ubah nama/email admin. Dipasang hanya saat terbuka, jadi isiannya selalu mulai dari awal. */
export function DialogAkun({ akun, tutup, setelahUbah }: Props) {
  const router = useRouter();
  const [nama, setNama] = useState(akun?.nama ?? '');
  const [email, setEmail] = useState(akun?.email ?? '');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);
  const judul = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    judul.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [tutup]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    setUmum(null);
    if (nama.trim().length < 2 || !email.includes('@')) {
      setUmum('Isi nama (minimal 2 karakter) dan email yang valid.');
      return;
    }
    setMemuat(true);
    try {
      const isian = { nama: nama.trim(), email: email.trim() };
      const hasil = akun ? await ubahAkun(akun.id_user, isian) : await buatAdmin(isian);
      router.refresh();
      if (akun) {
        setelahUbah?.(hasil.akun);
        tutup();
      } else {
        setSukses(hasil.pesan ?? 'Akun admin dibuat.');
      }
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message);
      } else setUmum('Akun gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="judul-akun">
      <div className="my-auto flex w-full max-w-md flex-col rounded-3xl border border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h3 id="judul-akun" ref={judul} tabIndex={-1} className="font-display text-lg font-bold text-ink outline-none">{akun ? 'Ubah Data Admin' : 'Undang Admin Baru'}</h3>
            <p className="text-[11px] text-ink-muted">
              {akun ? 'Mengganti email mencabut sesi login akun ini.' : 'Pemilik akun mengatur passwordnya sendiri lewat tautan di emailnya.'}
            </p>
          </div>
          <button type="button" onClick={tutup} aria-label="Tutup" className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {sukses ? (
          <div className="flex flex-col gap-4 p-6">
            <KotakSukses>{sukses}</KotakSukses>
            <Tombol type="button" onClick={tutup}>Selesai</Tombol>
          </div>
        ) : (
          <form onSubmit={kirim} noValidate className="flex flex-col gap-4 p-6">
            {umum && <KotakGalat>{umum}</KotakGalat>}
            <Medan id="akun-nama" label="Nama lengkap" ikon={UserRound} galat={galat?.field('nama')}>
              {(kelas, id) => <input id={id} value={nama} onChange={(e) => setNama(e.target.value)} maxLength={100} autoComplete="off" aria-invalid={!!galat?.field('nama') || undefined} className={kelas} />}
            </Medan>
            <Medan id="akun-email" label="Email" ikon={Mail} galat={galat?.field('email')}>
              {(kelas, id) => <input id={id} type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} autoComplete="off" aria-invalid={!!galat?.field('email') || undefined} className={kelas} />}
            </Medan>
            <div className="flex items-center justify-end gap-2">
              <Tombol type="button" varian="garis" onClick={tutup}>Batal</Tombol>
              <Tombol type="submit" memuat={memuat}>{akun ? 'Simpan Perubahan' : 'Kirim Undangan'}</Tombol>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
