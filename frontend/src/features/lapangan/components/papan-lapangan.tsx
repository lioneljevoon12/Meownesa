'use client';

import { CloudDownload, Download, RefreshCw, TriangleAlert, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Tombol } from '@/components/form-ui';
import { useSesi } from '@/features/sesi/sesi-provider';
import { useSinkron } from '../sinkron-provider';
import { useSalinan } from '../use-salinan';
import { TabAntrean } from './tab-antrean';
import { TabFeeding } from './tab-feeding';
import { TabKesehatan } from './tab-kesehatan';

type Tab = 'feeding' | 'kesehatan' | 'antrean';

interface PromptPasang extends Event {
  prompt: () => Promise<void>;
}

const jamLengkap = (ms: number) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(ms));

/**
 * Halaman mode lapangan: feeding dan kesehatan dari salinan di perangkat, dengan status koneksi dan antrean yang
 * selalu terlihat. Semua data layar ini dibaca dari IndexedDB, jadi halaman tetap bekerja tanpa sinyal.
 */
export function PapanLapangan() {
  const { profil } = useSesi();
  const { online, sedang, terakhirSinkron, galat, perluMasuk, jumlahMenunggu, jumlahDitolak, sinkronkan } = useSinkron();
  const { salinan, galat: galatLokal } = useSalinan();
  const [tab, setTab] = useState<Tab>('feeding');
  const [pasang, setPasang] = useState<PromptPasang | null>(null);

  useEffect(() => {
    const saat = (e: Event) => {
      e.preventDefault();
      setPasang(e as PromptPasang);
    };
    window.addEventListener('beforeinstallprompt', saat);
    return () => window.removeEventListener('beforeinstallprompt', saat);
  }, []);

  if (galatLokal) {
    return <p role="alert" className="rounded-2xl border border-coral/30 bg-coral/10 p-5 text-sm font-semibold text-coral">Mode lapangan tidak bisa dipakai: {galatLokal}</p>;
  }
  if (!salinan) return <p className="p-6 text-center text-xs text-ink-muted">Membuka data di perangkat…</p>;

  const belumAdaData = salinan.terakhirSinkron === null;
  const TAB: { id: Tab; label: string; lencana?: number }[] = [
    { id: 'feeding', label: 'Feeding' },
    { id: 'kesehatan', label: 'Kesehatan' },
    { id: 'antrean', label: 'Belum terkirim', lencana: jumlahMenunggu + jumlahDitolak },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <p className="text-xs text-ink-light">
          {belumAdaData ? 'Data lapangan belum diunduh ke perangkat ini.' : <>Data di perangkat per <strong className="text-ink">{jamLengkap(salinan.terakhirSinkron!)} WIB</strong>.</>}{' '}
          {!online && 'Anda sedang offline: catatan baru disimpan di perangkat.'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {pasang && (
            <Tombol type="button" varian="garis" ikon={Download} onClick={() => void pasang.prompt().then(() => setPasang(null))}>
              Pasang ke layar utama
            </Tombol>
          )}
          <Tombol type="button" ikon={RefreshCw} memuat={sedang} disabled={!online} onClick={() => void sinkronkan()}>
            Sinkronkan
          </Tombol>
        </div>
      </div>

      {perluMasuk && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-coral/30 bg-coral/10 p-4 text-xs font-semibold text-coral">
          <span className="flex items-start gap-2"><TriangleAlert className="mt-px h-4 w-4 flex-shrink-0" aria-hidden /> Sesi Anda berakhir. {jumlahMenunggu} catatan aman di perangkat dan akan dikirim setelah Anda masuk kembali.</span>
          <Link href={`/sesi/berakhir?lanjut=${encodeURIComponent('/admin/lapangan')}`} className="rounded-lg bg-coral px-3 py-1.5 text-white">Masuk kembali</Link>
        </div>
      )}
      {galat && !perluMasuk && <p role="alert" className="rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs font-semibold text-coral">Sinkronisasi gagal: {galat}</p>}

      {belumAdaData ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-8 text-center shadow-card">
          {online ? <CloudDownload className="h-8 w-8 text-magenta" aria-hidden /> : <WifiOff className="h-8 w-8 text-amber-600" aria-hidden />}
          <h2 className="font-display text-base font-extrabold text-ink">{online ? 'Mengunduh data lapangan…' : 'Data belum ada di perangkat ini'}</h2>
          <p className="max-w-md text-xs text-ink-light">
            {online ? 'Sesaat lagi kucing, lokasi, dan catatan terbaru tersedia untuk dipakai tanpa sinyal.' : 'Hubungkan ke internet sekali untuk mengunduh data kucing dan lokasi. Setelah itu halaman ini bisa dipakai tanpa sinyal.'}
          </p>
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Bagian mode lapangan" className="flex flex-wrap gap-2">
            {TAB.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${tab === t.id ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`}
              >
                {t.label}
                {!!t.lencana && <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === t.id ? 'bg-white text-magenta' : 'bg-amber-100 text-amber-800'}`}>{t.lencana}</span>}
              </button>
            ))}
          </div>
          <div role="tabpanel">
            {tab === 'feeding' && <TabFeeding salinan={salinan} idUser={profil.id_user} />}
            {tab === 'kesehatan' && <TabKesehatan salinan={salinan} idUser={profil.id_user} />}
            {tab === 'antrean' && <TabAntrean salinan={salinan} idUser={profil.id_user} />}
          </div>
        </>
      )}
    </div>
  );
}
