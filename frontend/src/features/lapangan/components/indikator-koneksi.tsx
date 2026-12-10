'use client';

import { CloudUpload, Loader2, TriangleAlert, Wifi, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { useSinkron } from '../sinkron-provider';

/**
 * Penanda di bilah atas: koneksi dan jumlah catatan yang belum sampai ke server. Selalu menjawab "apakah catatan saya
 * aman?" tanpa harus membuka halaman lapangan. Mengetuknya membuka halaman lapangan (daftar antrean).
 */
export function IndikatorKoneksi() {
  const { aktif, online, jumlahMenunggu, jumlahDitolak, sedang, perluMasuk } = useSinkron();
  if (!aktif) return null;

  let kelas = 'border-emerald-200 bg-emerald-50 text-emerald-800';
  let Ikon = Wifi;
  let teks = 'Online';

  if (perluMasuk) {
    kelas = 'border-coral/40 bg-coral/10 text-coral';
    Ikon = TriangleAlert;
    teks = `Masuk ulang · ${jumlahMenunggu} tertahan`;
  } else if (!online) {
    kelas = 'border-amber-300 bg-amber-50 text-amber-900';
    Ikon = WifiOff;
    teks = jumlahMenunggu ? `Offline · ${jumlahMenunggu} belum terkirim` : 'Offline';
  } else if (sedang) {
    kelas = 'border-line bg-cream text-ink-light';
    Ikon = Loader2;
    teks = 'Menyinkronkan…';
  } else if (jumlahMenunggu) {
    kelas = 'border-amber-300 bg-amber-50 text-amber-900';
    Ikon = CloudUpload;
    teks = `${jumlahMenunggu} belum terkirim`;
  } else if (jumlahDitolak) {
    kelas = 'border-coral/40 bg-coral/10 text-coral';
    Ikon = TriangleAlert;
    teks = `${jumlahDitolak} ditolak`;
  }

  return (
    <div role="status" aria-live="polite">
      <Link
        href="/admin/lapangan"
        title="Mode lapangan: lihat catatan yang belum terkirim"
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:brightness-95 ${kelas}`}
      >
        <Ikon className={`h-3.5 w-3.5 flex-shrink-0 ${sedang && online && !perluMasuk ? 'animate-spin' : ''}`} aria-hidden />
        <span className="max-w-[9rem] truncate sm:max-w-none">{teks}</span>
      </Link>
    </div>
  );
}
