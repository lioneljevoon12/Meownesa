'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { configureApi } from '@/lib/api';
import type { ProfilSesi } from '@/lib/peran';
import { bersihkanSalinan } from '@/features/lapangan/sinkron';
import { keluar as keluarApi, perpanjang } from './api';

interface Nilai {
  profil: ProfilSesi;
  /** Keluar: cabut token di server lalu ke halaman masuk. */
  keluar: () => Promise<void>;
}

const Konteks = createContext<Nilai | null>(null);

export function useSesi(): Nilai {
  const n = useContext(Konteks);
  if (!n) throw new Error('useSesi harus dipakai di dalam SesiProvider.');
  return n;
}

/** Perpanjang bila sisa umur token tinggal segini. */
const AMBANG_MS = 15 * 60 * 1000;
/** Pengguna dianggap aktif bila ada gerakan/ketikan dalam rentang ini; tanpa itu sesi dibiarkan habis sendiri. */
const AKTIF_MS = 30 * 60 * 1000;
const CEK_MS = 60 * 1000;

interface Props {
  profil: ProfilSesi;
  /** Epoch ms kedaluwarsa token saat halaman dimuat; null bila tidak diketahui. */
  kedaluwarsaAwal: number | null;
  children: React.ReactNode;
}

/**
 * Menjaga sesi di area bertanda login.
 *
 * Token pengurus hanya berumur 60 menit. Selama pengguna AKTIF, token diperpanjang diam-diam sebelum habis (satu
 * permintaan, dengan cookie diperbarui server). Tab yang dibiarkan menganggur tidak diperpanjang, jadi sesi tetap
 * berakhir sendiri. Backend membatasi total 12 jam sejak login: lewat itu perpanjangan ditolak dan pengguna diminta
 * masuk lagi. Respons 401 dari panggilan API mana pun juga mengarahkan ke halaman masuk.
 */
export function SesiProvider({ profil, kedaluwarsaAwal, children }: Props) {
  const kedaluwarsa = useRef<number | null>(kedaluwarsaAwal);
  const terakhirAktif = useRef(Date.now());
  const sedangMemperpanjang = useRef(false);
  const [mengalihkan, setMengalihkan] = useState(false);

  const keLogin = useCallback(() => {
    setMengalihkan(true);
    const lanjut = window.location.pathname + window.location.search;
    window.location.assign(`/sesi/berakhir?lanjut=${encodeURIComponent(lanjut)}`);
  }, []);

  useEffect(() => {
    configureApi({ onUnauthorized: keLogin });
  }, [keLogin]);

  useEffect(() => {
    const tandai = () => {
      terakhirAktif.current = Date.now();
    };
    const acara = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
    acara.forEach((a) => window.addEventListener(a, tandai, { passive: true }));

    async function periksa() {
      if (sedangMemperpanjang.current || document.visibilityState === 'hidden') return;
      const sisa = kedaluwarsa.current === null ? Infinity : kedaluwarsa.current - Date.now();
      const aktif = Date.now() - terakhirAktif.current < AKTIF_MS;

      // Token habis saat offline: jangan lempar ke halaman masuk (tidak akan termuat). Catatan tetap aman di antrean;
      // begitu sinyal kembali, pemeriksaan berikutnya mengarahkan ke login lalu kembali ke halaman ini.
      if (sisa <= 0) return navigator.onLine ? keLogin() : undefined;
      if (sisa > AMBANG_MS || !aktif) return;

      sedangMemperpanjang.current = true;
      try {
        // Kunci eksklusif: tidak berjalan di tengah pengiriman antrean (yang memegang kunci bersama), sehingga token tidak
        // berganti saat permintaan batch masih membawa token lama. Tanpa Web Locks, langsung jalan.
        const jalankan = () => perpanjang();
        kedaluwarsa.current = await (navigator.locks ? navigator.locks.request('meownesa-token', { mode: 'exclusive' }, jalankan) : jalankan());
      } catch (e) {
        // 401 = token sudah mati atau batas 12 jam tercapai: masuk lagi. Galat jaringan dicoba lagi pada pemeriksaan berikutnya.
        if ((e as { status?: number }).status === 401) keLogin();
      } finally {
        sedangMemperpanjang.current = false;
      }
    }

    const timer = setInterval(periksa, CEK_MS);
    const saatTampil = () => document.visibilityState === 'visible' && periksa();
    document.addEventListener('visibilitychange', saatTampil);
    periksa();

    return () => {
      acara.forEach((a) => window.removeEventListener(a, tandai));
      clearInterval(timer);
      document.removeEventListener('visibilitychange', saatTampil);
    };
  }, [keLogin]);

  const keluar = useCallback(async () => {
    setMengalihkan(true);
    try {
      // Salinan data admin dan cangkang halaman tidak boleh tertinggal untuk pengguna berikutnya di perangkat ini.
      // Antrean TIDAK dibuang: isinya catatan yang belum sampai ke server dan dikirim setelah pemiliknya masuk lagi.
      await Promise.all([bersihkanSalinan().catch(() => {}), typeof caches !== 'undefined' ? caches.keys().then((n) => Promise.all(n.filter((x) => x.startsWith('meownesa-halaman-')).map((x) => caches.delete(x)))).catch(() => {}) : undefined]);
      await keluarApi();
    } finally {
      window.location.assign('/masuk');
    }
  }, []);

  const nilai = useMemo(() => ({ profil, keluar }), [profil, keluar]);

  return (
    <Konteks.Provider value={nilai}>
      {children}
      {mengalihkan && <div className="fixed inset-0 z-[100] cursor-progress bg-white/40" aria-hidden />}
    </Konteks.Provider>
  );
}
