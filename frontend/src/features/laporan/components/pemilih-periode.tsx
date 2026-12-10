'use client';

import { ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BULAN_PERTAMA, bulanIniWib, geserBulan, namaBulan, polaBulan } from '../helpers';
import { JUMLAH_BULAN_TREN } from '../types';

export const hrefLaporan = (bulan: string, tren: number) => `/admin/laporan?bulan=${bulan}&tren=${tren}`;

/** Pilih bulan laporan dan rentang tren, serta cetak. Pilihan tersimpan di URL agar bisa dibagikan dan dimuat ulang. */
export function PemilihPeriode({ bulan, tren }: { bulan: string; tren: number }) {
  const router = useRouter();
  const ini = bulanIniWib();
  const sebelum = geserBulan(bulan, -1);
  const sesudah = geserBulan(bulan, 1);
  const bisaMundur = sebelum >= BULAN_PERTAMA;
  const bisaMaju = sesudah <= ini;
  const tombol = 'flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink transition hover:border-magenta hover:text-magenta';
  const mati = 'pointer-events-none opacity-40';

  return (
    <div className="flex flex-wrap items-end gap-x-6 gap-y-3 rounded-3xl border border-line bg-white p-4 shadow-card print:hidden sm:p-5">
      <div>
        <label htmlFor="pilih-bulan" className="mb-1.5 block text-xs font-bold text-ink">Bulan laporan</label>
        <div className="flex items-center gap-2">
          <Link href={hrefLaporan(bisaMundur ? sebelum : bulan, tren)} aria-label={`Bulan sebelumnya, ${namaBulan(sebelum)}`} aria-disabled={!bisaMundur} className={`${tombol} ${bisaMundur ? '' : mati}`}>
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </Link>
          <input
            id="pilih-bulan"
            type="month"
            value={bulan}
            min={BULAN_PERTAMA}
            max={ini}
            onChange={(e) => polaBulan.test(e.target.value) && e.target.value >= BULAN_PERTAMA && e.target.value <= ini && router.push(hrefLaporan(e.target.value, tren))}
            className="h-9 rounded-xl border border-line bg-cream/30 px-3 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
          />
          <Link href={hrefLaporan(bisaMaju ? sesudah : bulan, tren)} aria-label={`Bulan berikutnya, ${namaBulan(sesudah)}`} aria-disabled={!bisaMaju} className={`${tombol} ${bisaMaju ? '' : mati}`}>
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
          {bulan !== ini && <Link href={hrefLaporan(ini, tren)} className="rounded-xl px-2 py-2 text-xs font-bold text-magenta hover:underline">Bulan ini</Link>}
        </div>
      </div>

      <div>
        <span id="label-tren" className="mb-1.5 block text-xs font-bold text-ink">Rentang tren</span>
        <div role="group" aria-labelledby="label-tren" className="inline-flex gap-1 rounded-xl border border-line bg-cream/60 p-0.5 text-xs font-bold">
          {JUMLAH_BULAN_TREN.map((n) => (
            <Link key={n} href={hrefLaporan(bulan, n)} aria-current={n === tren ? 'true' : undefined} className={`rounded-lg px-3 py-1.5 transition ${n === tren ? 'bg-ink text-white' : 'text-ink-light hover:text-ink'}`}>
              {n} bulan
            </Link>
          ))}
        </div>
      </div>

      <button type="button" onClick={() => window.print()} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta/40">
        <Printer className="h-4 w-4" aria-hidden />
        Cetak Laporan
      </button>
    </div>
  );
}
