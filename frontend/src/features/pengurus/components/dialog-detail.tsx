'use client';

import { KeyRound, Pencil, ShieldOff, UserCheck, UserX, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { KotakGalat, KotakSukses, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { ambilAkun, reset2faAkun, resetPasswordAkun, ubahStatusAkun } from '../aksi';
import { bisaDikelola, bisaDireset, waktuWib } from '../helpers';
import type { DetailAkun, UserAkun } from '../types';
import { DialogAkun } from './dialog-akun';
import { LencanaStatusAkun } from './lencana-akun';

type Konfirmasi = 'tangguhkan' | 'reset' | 'dua-langkah';

const STATUS_KIRIM = { TERKIRIM: 'Terkirim', PENDING: 'Menunggu dikirim', GAGAL: 'Gagal terkirim' } as const;

/** Rincian satu akun beserta aksinya. Aksi yang merusak (tangguhkan, reset) meminta konfirmasi sekali lagi di tempat. */
export function DialogDetail({ id, tutup }: { id: number; tutup: () => void }) {
  const router = useRouter();
  const [data, setData] = useState<DetailAkun | null>(null);
  const [gagalMuat, setGagalMuat] = useState<string | null>(null);
  const [konfirmasi, setKonfirmasi] = useState<Konfirmasi | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);
  const [ubah, setUbah] = useState(false);
  const judul = useRef<HTMLHeadingElement>(null);

  const muat = useCallback(async () => {
    try {
      setData(await ambilAkun(id));
      setGagalMuat(null);
    } catch (e) {
      setGagalMuat(e instanceof ApiError && e.status !== 0 ? e.message : 'Rincian akun belum bisa dimuat.');
    }
  }, [id]);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    judul.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && !ubah && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [tutup, ubah]);

  async function jalankan(aksi: () => Promise<{ akun: UserAkun; pesan?: string }>) {
    setMemuat(true);
    setGalat(null);
    setSukses(null);
    try {
      const hasil = await aksi();
      setSukses(hasil.pesan ?? 'Tersimpan.');
      setKonfirmasi(null);
      await muat();
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError && e.status !== 0 ? e.message : 'Aksi gagal. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  const kelolaAdmin = data ? bisaDikelola(data.role) : false;
  const bolehReset = data ? bisaDireset(data.role) : false;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="judul-detail-akun">
        <div className="my-auto flex w-full max-w-2xl flex-col rounded-3xl border border-line bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-4">
            <div className="min-w-0">
              <h3 id="judul-detail-akun" ref={judul} tabIndex={-1} className="truncate font-display text-lg font-bold text-ink outline-none">{data?.nama ?? 'Rincian akun'}</h3>
              <p className="truncate text-[11px] text-ink-muted">{data?.email ?? 'Memuat'}</p>
            </div>
            <button type="button" onClick={tutup} aria-label="Tutup" className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>

          <div className="flex flex-col gap-5 p-6">
            {gagalMuat && <KotakGalat>{gagalMuat}</KotakGalat>}
            {!data && !gagalMuat && <p className="text-xs text-ink-muted" role="status">Memuat rincian akun</p>}
            {sukses && <KotakSukses>{sukses}</KotakSukses>}
            {galat && <KotakGalat>{galat}</KotakGalat>}

            {data && (
              <>
                <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <Butir label="Peran">{data.role_label}</Butir>
                  <Butir label="Status"><LencanaStatusAkun status={data.status_akun} /></Butir>
                  <Butir label="Verifikasi dua langkah">{data.dua_langkah_aktif ? 'Aktif' : 'Tidak aktif'}</Butir>
                  <Butir label="Sesi login aktif">{data.sesi_aktif}</Butir>
                  <Butir label="Login terakhir">{waktuWib(data.login_terakhir)}</Butir>
                  <Butir label="Dibuat">{waktuWib(data.dibuat_pada)}</Butir>
                </dl>

                {data.undangan_terakhir && (
                  <section aria-labelledby="judul-undangan" className="rounded-xl border border-line bg-cream/40 p-3.5 text-xs">
                    <h4 id="judul-undangan" className="font-bold text-ink">Email {data.undangan_terakhir.jenis.toLowerCase()} terakhir</h4>
                    <p className="mt-1 text-ink-muted">
                      {STATUS_KIRIM[data.undangan_terakhir.status_pengiriman]}
                      {data.undangan_terakhir.tanggal_dikirim && ` pada ${waktuWib(data.undangan_terakhir.dibuat_pada)}`}
                      {data.undangan_terakhir.catatan_galat && `. ${data.undangan_terakhir.catatan_galat}`}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-muted">Tautan aktivasi hanya dikirim ke email pemilik dan tidak ditampilkan di sini.</p>
                  </section>
                )}

                <section aria-labelledby="judul-aktivitas">
                  <h4 id="judul-aktivitas" className="mb-2 text-xs font-bold text-ink">Aktivitas terakhir</h4>
                  {data.aktivitas_terakhir.length === 0 ? (
                    <p className="text-xs text-ink-muted">Belum ada aktivitas tercatat.</p>
                  ) : (
                    <ul className="divide-y divide-line/60 rounded-xl border border-line text-xs">
                      {data.aktivitas_terakhir.map((a, i) => (
                        <li key={i} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2">
                          <span><strong className="font-semibold text-ink">{a.aktivitas}</strong>{a.nama_tabel && <span className="text-ink-muted"> · {a.nama_tabel}{a.id_data ? ` #${a.id_data}` : ''}</span>}</span>
                          <span className="font-mono text-[11px] text-ink-muted">{waktuWib(a.waktu_aktivitas)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {!bolehReset && <p className="rounded-xl border border-line bg-cream/40 p-3 text-xs text-ink-muted">Akun Super Admin tidak dapat diubah dari halaman ini.</p>}

                {bolehReset && (
                  <div className="flex flex-col gap-3 border-t border-line pt-4">
                    {konfirmasi ? (
                      <div role="alertdialog" aria-label="Konfirmasi aksi" className="flex flex-col gap-3 rounded-xl border border-coral/30 bg-coral/10 p-4 text-xs">
                        <p className="font-semibold text-ink">
                          {konfirmasi === 'tangguhkan' && 'Tangguhkan akun ini? Semua sesi loginnya langsung dikeluarkan dan ia tidak bisa masuk sampai diaktifkan kembali.'}
                          {konfirmasi === 'reset' && 'Reset kredensial? Sesi login dicabut, akun kembali menunggu aktivasi, dan tautan atur password baru dikirim ke emailnya.'}
                          {konfirmasi === 'dua-langkah' && 'Reset verifikasi dua langkah? Semua sesi loginnya dikeluarkan dan ia masuk dengan password saja sampai mendaftarkan ulang.'}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Tombol
                            type="button"
                            varian="bahaya"
                            memuat={memuat}
                            onClick={() =>
                              jalankan(() =>
                                konfirmasi === 'tangguhkan' ? ubahStatusAkun(data.id_user, 'nonaktif') : konfirmasi === 'reset' ? resetPasswordAkun(data.id_user) : reset2faAkun(data.id_user),
                              )
                            }
                          >
                            {konfirmasi === 'tangguhkan' ? 'Ya, tangguhkan' : konfirmasi === 'reset' ? 'Ya, reset kredensial' : 'Ya, reset 2FA'}
                          </Tombol>
                          <Tombol type="button" varian="garis" disabled={memuat} onClick={() => setKonfirmasi(null)}>Batal</Tombol>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {kelolaAdmin && <Tombol type="button" varian="garis" ikon={Pencil} onClick={() => setUbah(true)}>Ubah Data</Tombol>}
                        {data.status_akun === 'aktif' && <Tombol type="button" varian="bahaya" ikon={UserX} onClick={() => { setSukses(null); setGalat(null); setKonfirmasi('tangguhkan'); }}>Tangguhkan</Tombol>}
                        {data.status_akun === 'nonaktif' && <Tombol type="button" ikon={UserCheck} memuat={memuat} onClick={() => jalankan(() => ubahStatusAkun(data.id_user, 'aktif'))}>Aktifkan Kembali</Tombol>}
                        {data.status_akun !== 'nonaktif' && (
                          <Tombol type="button" varian="garis" ikon={KeyRound} onClick={() => { setSukses(null); setGalat(null); setKonfirmasi('reset'); }}>
                            {data.status_akun === 'menunggu_aktivasi' ? 'Kirim Ulang Undangan' : 'Reset Kredensial'}
                          </Tombol>
                        )}
                        {kelolaAdmin && data.dua_langkah_aktif && <Tombol type="button" varian="garis" ikon={ShieldOff} onClick={() => { setSukses(null); setGalat(null); setKonfirmasi('dua-langkah'); }}>Reset 2FA</Tombol>}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {ubah && data && <DialogAkun akun={data} tutup={() => setUbah(false)} setelahUbah={() => { setSukses('Data akun berhasil diperbarui.'); void muat(); }} />}
    </>
  );
}

function Butir({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-cream/30 px-3 py-2">
      <dt className="text-[10px] font-bold text-ink-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold text-ink">{children}</dd>
    </div>
  );
}
