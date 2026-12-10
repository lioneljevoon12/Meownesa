'use client';

import { CalendarCheck, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { tambahCatatan, hapusCatatan } from '../aksi';
import type { Catatan } from '../types';

interface Props {
  idPengajuan: number;
  catatan: Catatan[];
  /** Hanya penulis yang boleh menghapus catatannya (aturan backend). */
  idPengguna: number;
  /** Data pribadi sudah dihapus sesuai retensi: catatan baru ditolak backend. */
  terkunci: boolean;
}

function tanggalWaktu(iso: string | null) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso));
}

export function CatatanPengajuanPanel({ idPengajuan, catatan, idPengguna, terkunci }: Props) {
  const router = useRouter();
  const [jenis, setJenis] = useState<Catatan['jenis']>('Catatan');
  const [isi, setIsi] = useState('');
  const [kunjungan, setKunjungan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [hapusId, setHapusId] = useState<number | null>(null);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setMemuat(true);
    setGalat(null);
    setUmum(null);
    try {
      await tambahCatatan(idPengajuan, { jenis, isi: isi.trim(), ...(jenis === 'Kunjungan Rumah' && kunjungan ? { tanggal_kunjungan: kunjungan } : {}) });
      setIsi('');
      setKunjungan('');
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? (er.field('pengajuan') ?? null) : er.message);
      } else setUmum('Catatan gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  async function hapus(id: number) {
    setMemuat(true);
    setUmum(null);
    try {
      await hapusCatatan(idPengajuan, id);
      setHapusId(null);
      router.refresh();
    } catch (er) {
      setUmum(er instanceof ApiError ? er.message : 'Catatan gagal dihapus.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {terkunci ? (
        <p className="rounded-xl bg-cream/60 p-4 text-xs text-ink-light">Data pribadi pengajuan ini sudah dihapus sesuai kebijakan retensi, sehingga catatan baru tidak dapat ditambahkan.</p>
      ) : (
        <form onSubmit={kirim} className="flex flex-col gap-3" noValidate>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Jenis catatan">
            {(['Catatan', 'Kunjungan Rumah'] as const).map((j) => (
              <label key={j} className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${jenis === j ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink hover:border-magenta/40'}`}>
                <input type="radio" name="jenis-catatan" checked={jenis === j} onChange={() => setJenis(j)} className="sr-only" />
                {j}
              </label>
            ))}
          </div>
          <Medan id="isi-catatan" label="Isi catatan" galat={galat?.field('isi')}>
            {(k, id) => <textarea id={id} rows={3} value={isi} maxLength={2000} onChange={(e) => setIsi(e.target.value)} placeholder="Contoh: Sudah dihubungi lewat WhatsApp, bersedia kunjungan Sabtu." aria-invalid={!!galat?.field('isi') || undefined} aria-describedby={galat?.field('isi') ? `${id}-galat` : undefined} className={k} />}
          </Medan>
          {jenis === 'Kunjungan Rumah' && (
            <div className="max-w-xs">
              <Medan id="tgl-kunjungan" label="Tanggal kunjungan (opsional)" galat={galat?.field('tanggal_kunjungan')} petunjuk="Boleh tanggal yang sudah lewat atau rencana ke depan.">
                {(k, id) => <input id={id} type="date" value={kunjungan} min="2020-01-01" onChange={(e) => setKunjungan(e.target.value)} className={k} />}
              </Medan>
            </div>
          )}
          {umum && <KotakGalat>{umum}</KotakGalat>}
          <div className="flex justify-end"><Tombol type="submit" memuat={memuat} disabled={isi.trim().length < 3}>Tambah Catatan</Tombol></div>
        </form>
      )}

      {catatan.length === 0 ? (
        <p className="text-xs text-ink-muted">Belum ada catatan internal. Catatan tidak pernah terlihat oleh pemohon.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {catatan.map((c) => (
            <li key={c.id_catatan} className="rounded-xl border border-line bg-cream/40 p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-[11px] text-ink-muted">
                  <strong className="text-ink">{c.penulis?.nama ?? 'Admin'}</strong> · {tanggalWaktu(c.dibuat_pada)}
                  {c.jenis === 'Kunjungan Rumah' && (
                    <span className="ml-2 inline-flex items-center gap-1 rounded-md border border-magenta/20 bg-magenta-50 px-1.5 py-0.5 font-bold text-magenta">
                      <CalendarCheck className="h-3 w-3" aria-hidden /> Kunjungan Rumah{c.tanggal_kunjungan ? `, ${tanggalPanjang(c.tanggal_kunjungan)}` : ''}
                    </span>
                  )}
                </p>
                {c.penulis?.id_user === idPengguna && (
                  hapusId === c.id_catatan ? (
                    <span className="flex items-center gap-2 text-[11px] font-bold">
                      <button type="button" disabled={memuat} onClick={() => hapus(c.id_catatan)} className="rounded-md bg-coral px-2 py-1 text-white disabled:opacity-60">Hapus</button>
                      <button type="button" onClick={() => setHapusId(null)} className="text-ink-muted">Batal</button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setHapusId(c.id_catatan)} aria-label="Hapus catatan" className="rounded-md p-1 text-coral hover:bg-coral-light"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                  )
                )}
              </div>
              <p className="mt-1.5 whitespace-pre-line text-xs text-ink-light">{c.isi}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
