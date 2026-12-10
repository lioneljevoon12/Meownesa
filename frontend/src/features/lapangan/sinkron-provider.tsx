'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { useSesi } from '@/features/sesi/sesi-provider';
import { bacaAntrean } from './antrean';
import { bacaMeta, langgananPerubahan } from './db';
import { kirimAntrean, tarik } from './sinkron';

interface Nilai {
  /** Ada koneksi dan server menjawab (navigator.onLine saja tidak cukup: sinyal "penuh" bisa tanpa internet). */
  online: boolean;
  /** Catatan milik akun ini yang belum sampai ke server. */
  jumlahMenunggu: number;
  /** Catatan yang ditolak server dan menunggu keputusan petugas (buang atau perbaiki). */
  jumlahDitolak: number;
  sedang: boolean;
  /** Waktu (ms) tarikan data terakhir yang berhasil; null = belum pernah. */
  terakhirSinkron: number | null;
  galat: string | null;
  /** Token ditolak server: antrean aman di perangkat, tetapi harus masuk lagi sebelum bisa dikirim. */
  perluMasuk: boolean;
  /** Fitur lapangan hanya untuk Admin Jaga Satwa (jalur backend role:admin). */
  aktif: boolean;
  sinkronkan: () => Promise<void>;
}

const Konteks = createContext<Nilai | null>(null);

export function useSinkron(): Nilai {
  const n = useContext(Konteks);
  if (!n) throw new Error('useSinkron harus dipakai di dalam SinkronProvider.');
  return n;
}

const CEK_MS = 30_000;
const TARIK_BERKALA_MS = 5 * 60_000;

/**
 * Mesin sinkronisasi mode lapangan, hidup selama area admin terbuka: mendaftarkan service worker, memantau koneksi,
 * dan mengirim antrean + menarik data (a) saat halaman dibuka, (b) begitu sinyal kembali, (c) saat tab kembali
 * tampak, dan (d) berkala selama antrean tidak kosong. Satu tab saja yang menyinkron pada satu waktu (Web Locks);
 * UUID per catatan menjamin kalaupun dua tab sempat mengirim bersamaan, hasilnya tetap satu catatan.
 */
export function SinkronProvider({ children }: { children: React.ReactNode }) {
  const { profil } = useSesi();
  const idUser = profil.id_user;
  const aktif = profil.role === 'admin';

  const [navOnline, setNavOnline] = useState(true);
  const [terjangkau, setTerjangkau] = useState(true);
  const [jumlahMenunggu, setMenunggu] = useState(0);
  const [jumlahDitolak, setDitolak] = useState(0);
  const [sedang, setSedang] = useState(false);
  const [terakhirSinkron, setTerakhir] = useState<number | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [perluMasuk, setPerluMasuk] = useState(false);

  const sibuk = useRef(false);
  const perluMasukRef = useRef(false);
  const menungguRef = useRef(0);
  const terjangkauRef = useRef(true);
  const terakhirJalan = useRef(0);

  const hitung = useCallback(async () => {
    try {
      const a = (await bacaAntrean()).filter((i) => i.id_user === idUser);
      menungguRef.current = a.filter((i) => i.status === 'menunggu').length;
      setMenunggu(menungguRef.current);
      setDitolak(a.filter((i) => i.status === 'ditolak').length);
      setTerakhir((await bacaMeta<number>('terakhir_sinkron')) ?? null);
    } catch {
      /* penyimpanan lokal tidak tersedia: indikator tetap tampil tanpa hitungan */
    }
  }, [idUser]);

  const jalankan = useCallback(async () => {
    if (!aktif || sibuk.current || !navigator.onLine) return;
    sibuk.current = true;

    const kerja = async () => {
      setSedang(true);
      setGalat(null);
      terakhirJalan.current = Date.now();
      try {
        await kirimAntrean(idUser);
        await tarik(idUser);
        terjangkauRef.current = true;
        setTerjangkau(true);
        perluMasukRef.current = false;
        setPerluMasuk(false);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          perluMasukRef.current = true;
          setPerluMasuk(true);
        } else if (e instanceof ApiError && (e.status === 0 || e.status === 502 || e.status === 503 || e.status === 504)) {
          // Tanpa jaringan, atau server/backend tidak menjawab: untuk petugas keduanya berarti "belum bisa mengirim".
          terjangkauRef.current = false;
          setTerjangkau(false);
        } else {
          setGalat(e instanceof ApiError ? e.message : 'Penyimpanan di perangkat ini bermasalah. Muat ulang halaman.');
        }
      } finally {
        setSedang(false);
        await hitung();
      }
    };

    try {
      if (navigator.locks) {
        // Perpanjangan token (SesiProvider) meminta kunci eksklusif yang sama: tidak pernah terjadi di tengah pengiriman.
        await navigator.locks.request('meownesa-sinkron', { ifAvailable: true }, async (kunci) => {
          if (kunci) await navigator.locks.request('meownesa-token', { mode: 'shared' }, kerja);
        });
      } else {
        await kerja();
      }
    } finally {
      sibuk.current = false;
    }
  }, [aktif, idUser, hitung]);

  const sinkronkan = useCallback(async () => {
    perluMasukRef.current = false;
    setPerluMasuk(false);
    await jalankan();
  }, [jalankan]);

  // Service worker (hanya build produksi: di mode dev, chunk tak ber-hash akan tertahan di cache).
  useEffect(() => {
    if (!aktif || process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
  }, [aktif]);

  useEffect(() => {
    if (!aktif) return;
    setNavOnline(navigator.onLine);
    void hitung();
    const unsub = langgananPerubahan(() => void hitung());

    const saatOnline = () => {
      setNavOnline(true);
      terjangkauRef.current = true;
      setTerjangkau(true);
      void jalankan();
    };
    const saatOffline = () => setNavOnline(false);
    const saatTampil = () => document.visibilityState === 'visible' && void jalankan();

    window.addEventListener('online', saatOnline);
    window.addEventListener('offline', saatOffline);
    document.addEventListener('visibilitychange', saatTampil);
    void jalankan();

    const timer = setInterval(() => {
      if (!navigator.onLine || perluMasukRef.current) return;
      if (menungguRef.current > 0 || !terjangkauRef.current || Date.now() - terakhirJalan.current > TARIK_BERKALA_MS) void jalankan();
    }, CEK_MS);

    return () => {
      unsub();
      clearInterval(timer);
      window.removeEventListener('online', saatOnline);
      window.removeEventListener('offline', saatOffline);
      document.removeEventListener('visibilitychange', saatTampil);
    };
  }, [aktif, hitung, jalankan]);

  const nilai = useMemo<Nilai>(
    () => ({ online: navOnline && terjangkau, jumlahMenunggu, jumlahDitolak, sedang, terakhirSinkron, galat, perluMasuk, aktif, sinkronkan }),
    [navOnline, terjangkau, jumlahMenunggu, jumlahDitolak, sedang, terakhirSinkron, galat, perluMasuk, aktif, sinkronkan],
  );

  return <Konteks.Provider value={nilai}>{children}</Konteks.Provider>;
}
