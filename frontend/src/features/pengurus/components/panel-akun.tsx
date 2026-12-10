'use client';

import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { LABEL_PERAN } from '@/lib/peran';
import { waktuWib } from '../helpers';
import type { UserAkun } from '../types';
import { DialogAkun } from './dialog-akun';
import { DialogDetail } from './dialog-detail';
import { LencanaStatusAkun } from './lencana-akun';

/** Tabel akun dengan dialog undang admin dan rincian. Filter dan halaman dirender server di sekitarnya. */
export function PanelAkun({ daftar, tengah, kosong, bawah }: { daftar: UserAkun[]; tengah: React.ReactNode; kosong: React.ReactNode; bawah?: React.ReactNode }) {
  const [undang, setUndang] = useState(false);
  const [lihat, setLihat] = useState<number | null>(null);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-ink-muted">Akun dinonaktifkan, tidak pernah dihapus, supaya jejak audit dan riwayatnya tetap utuh.</p>
        <button type="button" onClick={() => setUndang(true)} className="flex items-center gap-2 rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
          <UserPlus className="h-4 w-4" aria-hidden />
          Undang Admin
        </button>
      </div>

      {tengah}

      {daftar.length === 0 ? (
        kosong
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Daftar akun</caption>
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-bold text-ink">
                  <th scope="col" className="px-4 py-3.5">Pengguna</th>
                  <th scope="col" className="px-4 py-3.5">Peran</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5">2FA</th>
                  <th scope="col" className="px-4 py-3.5">Login terakhir</th>
                  <th scope="col" className="px-4 py-3.5 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {daftar.map((a) => (
                  <tr key={a.id_user} className="transition hover:bg-cream/40">
                    <td className="px-4 py-3.5">
                      <span className="block font-semibold text-ink">{a.nama}</span>
                      <span className="block text-[11px] text-ink-muted">{a.email}</span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-ink">{LABEL_PERAN[a.role] ?? a.role_label}</td>
                    <td className="px-4 py-3.5"><LencanaStatusAkun status={a.status_akun} /></td>
                    <td className="px-4 py-3.5 text-ink-muted">{a.dua_langkah_aktif ? 'Aktif' : 'Tidak'}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[11px] text-ink-muted">{waktuWib(a.login_terakhir)}</td>
                    <td className="px-4 py-3.5 text-center">
                      <button type="button" onClick={() => setLihat(a.id_user)} aria-label={`Rincian akun ${a.nama}`} className="rounded-lg border border-line bg-white px-3 py-1.5 text-[11px] font-bold text-ink transition hover:border-magenta/40 hover:text-magenta">
                        Rincian
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {bawah}

      {undang && <DialogAkun tutup={() => setUndang(false)} />}
      {lihat !== null && <DialogDetail id={lihat} tutup={() => setLihat(null)} />}
    </>
  );
}
