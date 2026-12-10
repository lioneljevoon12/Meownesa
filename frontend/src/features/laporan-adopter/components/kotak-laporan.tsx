'use client';

import { Check, Mail, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { tautanWhatsApp } from '@/features/adopsi-admin/helpers';
import { KELAS_KONDISI } from '@/features/pasca-adopsi/helpers';
import { TombolBerkas } from '@/features/adopsi-admin/components/tombol-berkas';
import { catatLaporan, tolakLaporan } from '../aksi';
import { NAMA_LAPORAN, type Laporan, type StatusLaporan } from '../types';

const KELAS_LAPORAN: Record<StatusLaporan, string> = {
  MENUNGGU: 'border-sun/40 bg-sun-light text-ink',
  DICATAT: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DITOLAK: 'border-coral/30 bg-coral-light text-coral',
};

/** Pesan galat pertama dari backend (aturan bisnis seperti "pemantauan sudah berakhir" datang sebagai galat 422). */
const pesanGalat = (e: unknown) => (e instanceof ApiError ? (Object.values(e.errors)[0]?.[0] ?? e.message) : 'Permintaan gagal. Coba lagi.');

function Tinjau({ laporan }: { laporan: Laporan }) {
  const router = useRouter();
  const [mode, setMode] = useState<'catat' | 'tolak' | null>(null);
  const [teks, setTeks] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  const buka = (m: 'catat' | 'tolak') => {
    setMode(m);
    setTeks('');
    setGalat(null);
  };

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    if (mode === 'tolak' && teks.trim().length < 5) {
      setGalat('Alasan penolakan minimal 5 karakter. Adopter akan membacanya.');
      return;
    }
    setMemuat(true);
    try {
      if (mode === 'catat') await catatLaporan(laporan.id_laporan, teks);
      else await tolakLaporan(laporan.id_laporan, teks.trim());
      router.refresh();
    } catch (er) {
      setGalat(pesanGalat(er));
      setMemuat(false);
    }
  }

  if (!mode) {
    return (
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => buka('catat')} className="inline-flex items-center gap-1.5 rounded-xl bg-magenta px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark">
          <Check className="h-4 w-4" aria-hidden />
          Catat sebagai pembaruan
        </button>
        <button type="button" onClick={() => buka('tolak')} className="inline-flex items-center gap-1.5 rounded-xl border border-coral/40 px-4 py-2 text-xs font-bold text-coral transition hover:bg-coral-light">
          <X className="h-4 w-4" aria-hidden />
          Tolak
        </button>
      </div>
    );
  }

  const catat = mode === 'catat';
  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-3 rounded-2xl border border-line bg-cream/40 p-4">
      <p className="text-xs leading-relaxed text-ink-light">
        {catat
          ? `Laporan ini masuk ke riwayat pemantauan resmi dengan tanggal ${tanggalPanjang(laporan.tanggal_laporan)} dan kondisi ${laporan.status_kondisi}. Jadwal kabar berikutnya bergeser 7 hari dari tanggal itu.`
          : 'Laporan tidak masuk riwayat pemantauan. Alasan di bawah ini terlihat oleh adopter.'}
      </p>
      {catat && laporan.status_kondisi === 'Meninggal' && (
        <p role="note" className="rounded-xl border border-sun/40 bg-sun-light px-3.5 py-2.5 text-xs font-semibold text-ink">Mencatat laporan Meninggal mengakhiri pemantauan adopsi ini.</p>
      )}
      <Medan id={`teks-${laporan.id_laporan}`} label={catat ? 'Catatan admin (opsional, internal)' : 'Alasan penolakan (wajib)'} petunjuk={catat ? 'Mis. sudah ditelepon, adopter menyusul foto.' : 'Mis. kabar ini untuk kucing lain atau datanya tidak sesuai.'}>
        {(k, id) => <textarea id={id} rows={3} maxLength={500} value={teks} onChange={(e) => setTeks(e.target.value)} className={k} />}
      </Medan>
      {galat && <KotakGalat>{galat}</KotakGalat>}
      <div className="flex flex-wrap justify-end gap-2.5">
        <button type="button" disabled={memuat} onClick={() => setMode(null)} className="rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-cream">Batal</button>
        <Tombol type="submit" varian={catat ? 'utama' : 'bahaya'} memuat={memuat}>{catat ? 'Catat Laporan' : 'Tolak Laporan'}</Tombol>
      </div>
    </form>
  );
}

/** Daftar laporan kondisi dari adopter. Yang menunggu bisa dicatat ke riwayat resmi atau ditolak dengan alasan (BR-13). */
export function KotakLaporan({ daftar }: { daftar: Laporan[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {daftar.map((l) => {
        const wa = tautanWhatsApp(l.adopter?.nomor_whatsapp);
        const nama = l.kucing?.nama_kucing ?? 'Kucing';
        return (
          <li key={l.id_laporan} className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-display text-base font-extrabold text-ink">{nama} <span className="font-mono text-xs font-normal text-ink-muted">{l.kucing?.kode_kucing}</span></h3>
                <p className="mt-0.5 text-xs text-ink-muted">Adopter: <strong className="text-ink">{l.adopter?.nama ?? 'Tidak tercatat'}</strong> · dilaporkan {tanggalPanjang(l.tanggal_laporan)}</p>
              </div>
              <span className="flex items-center gap-2">
                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_KONDISI[l.status_kondisi]}`}>{l.status_kondisi}</span>
                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_LAPORAN[l.status_laporan]}`}>{NAMA_LAPORAN[l.status_laporan]}</span>
              </span>
            </div>

            <p className="whitespace-pre-line rounded-2xl bg-cream/60 px-4 py-3 text-xs leading-relaxed text-ink-light">{l.catatan ?? 'Adopter tidak menulis catatan.'}</p>

            {l.foto?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Foto lampiran adopter">
                <span className="text-[11px] font-semibold text-ink-muted">Foto dari adopter:</span>
                {l.foto.map((f, i) => (
                  <TombolBerkas key={f.id_foto} path={`admin/laporan-adopter/${l.id_laporan}/foto/${f.id_foto}`} label={`Foto ${i + 1}`} ikon="gambar" />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                  WhatsApp adopter
                </a>
              )}
              {l.adopter?.email && (
                <a href={`mailto:${l.adopter.email}`} className="inline-flex items-center gap-1.5 text-magenta hover:underline">
                  <Mail className="h-3.5 w-3.5" aria-hidden />
                  {l.adopter.email}
                </a>
              )}
              <Link href={`/admin/pasca-adopsi?riwayat=${l.id_serah_terima}#riwayat`} className="text-ink-muted hover:text-ink hover:underline">Riwayat pemantauan</Link>
            </div>

            {l.status_laporan === 'MENUNGGU' ? (
              <Tinjau laporan={l} />
            ) : (
              <p className="border-t border-line pt-3 text-xs text-ink-muted">
                {l.status_laporan === 'DICATAT' ? 'Dicatat' : 'Ditolak'}
                {l.ditinjau_pada ? ` pada ${tanggalPanjang(l.ditinjau_pada)}` : ''}
                {l.catatan_admin ? (
                  <>
                    . {l.status_laporan === 'DITOLAK' ? 'Alasan: ' : 'Catatan admin: '}
                    <span className="text-ink-light">{l.catatan_admin}</span>
                  </>
                ) : (
                  '.'
                )}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
