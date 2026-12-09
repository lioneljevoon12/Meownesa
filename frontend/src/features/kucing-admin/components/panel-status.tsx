'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tandaiStatus } from '../aksi';
import { hariIniWib } from '../helpers';

/** Transisi yang diizinkan backend (StatusKucingService); status lain hanya berubah lewat alur adopsi. */
const TUJUAN: Record<string, string[]> = {
  Terdata: ['Hilang', 'Almarhum'],
  Tersedia: ['Terdata', 'Hilang', 'Almarhum'],
  Hilang: ['Terdata', 'Almarhum'],
  Almarhum: ['Terdata'],
};

const NAMA_TUJUAN: Record<string, string> = { Terdata: 'Terdata (ditemukan atau koreksi)', Hilang: 'Hilang', Almarhum: 'Almarhum' };

/** Penandaan status satu kucing: wajib tanggal kejadian; alasan wajib bila mengoreksi Almarhum. */
export function PanelStatus({ idKucing, status }: { idKucing: number; status: string }) {
  const router = useRouter();
  const tujuan = TUJUAN[status] ?? [];
  const [target, setTarget] = useState(tujuan[0] ?? '');
  const [tanggal, setTanggal] = useState(hariIniWib());
  const [alasan, setAlasan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  // Setelah status berubah (halaman dimuat ulang), pilihan tujuan mengikuti status baru; pesan hasil tetap tampil.
  useEffect(() => setTarget(TUJUAN[status]?.[0] ?? ''), [status]);

  if (tujuan.length === 0) {
    return <p className="rounded-xl bg-cream/60 p-4 text-xs text-ink-light">Status {status} berubah mengikuti alur adopsi, bukan dari sini. Selesaikan atau tolak pengajuan adopsinya lebih dulu bila perlu mengubahnya.</p>;
  }

  const wajibAlasan = status === 'Almarhum';

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setMemuat(true);
    setGalat(null);
    setUmum(null);
    setPesan(null);
    try {
      const res = await tandaiStatus(idKucing, target, tanggal, alasan.trim());
      setPesan(res.message ?? 'Status diperbarui.');
      setAlasan('');
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? null : er.message);
      } else setUmum('Status gagal diubah. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Medan id="tujuan" label="Tandai sebagai" galat={galat?.field('status')}>
          {(k, id) => (
            <select id={id} value={target} onChange={(e) => setTarget(e.target.value)} className={k}>
              {tujuan.map((t) => <option key={t} value={t}>{NAMA_TUJUAN[t]}</option>)}
            </select>
          )}
        </Medan>
        <Medan id="tgl-kejadian" label="Tanggal kejadian" galat={galat?.field('tanggal')} petunjuk="Kapan kejadiannya, bukan kapan dicatat.">
          {(k, id) => <input id={id} type="date" required value={tanggal} max={hariIniWib()} min="2015-01-01" onChange={(e) => setTanggal(e.target.value)} className={k} />}
        </Medan>
      </div>
      <Medan id="alasan" label={wajibAlasan ? 'Alasan (wajib untuk koreksi)' : 'Alasan (opsional)'} galat={galat?.field('alasan')}>
        {(k, id) => <input id={id} value={alasan} required={wajibAlasan} maxLength={500} onChange={(e) => setAlasan(e.target.value)} placeholder="Contoh: ditemukan di dekat gedung rektorat" className={k} />}
      </Medan>
      {umum && <KotakGalat>{umum}</KotakGalat>}
      {pesan && <KotakSukses>{pesan}</KotakSukses>}
      <div className="flex justify-end">
        <Tombol type="submit" memuat={memuat} disabled={!target || !tanggal}>Simpan Status</Tombol>
      </div>
    </form>
  );
}
