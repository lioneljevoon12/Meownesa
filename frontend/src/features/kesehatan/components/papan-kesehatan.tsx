'use client';

import { CalendarClock, History, Plus, Stethoscope } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { tanggalPanjang } from '@/lib/format';
import type { JatuhTempo, PilihanKucing, Prefill, StatusTempo } from '../types';
import { FormCatat } from './form-catat';

const LENCANA: Record<StatusTempo, string> = {
  terlambat: 'border-coral/30 bg-coral-light text-coral',
  hari_ini: 'border-sun-dark/30 bg-sun-light text-ink',
  segera: 'border-magenta/20 bg-magenta-50 text-magenta',
};

function teksTempo(j: JatuhTempo) {
  if (j.status === 'terlambat') return `Terlambat ${j.terlambat_hari} hari`;
  if (j.status === 'hari_ini') return 'Jatuh tempo hari ini';
  return `${j.sisa_hari} hari lagi`;
}

/** Daftar jatuh tempo (paling terlambat di atas) dan panel catat tindakan; tombol di tiap baris mengisi panel. */
export function PapanKesehatan({ daftar, kucing }: { daftar: JatuhTempo[]; kucing: PilihanKucing[] }) {
  const [buka, setBuka] = useState(false);
  const [prefill, setPrefill] = useState<(Prefill & { n: number }) | null>(null);
  const panel = useRef<HTMLElement>(null);

  function catat(j: JatuhTempo) {
    setPrefill((p) => ({ idKucing: j.kucing.id_kucing, jenis: j.jenis_tindakan, n: (p?.n ?? 0) + 1 }));
    setBuka(true);
    setTimeout(() => panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  return (
    <div className="flex flex-col gap-6">
      <section ref={panel} className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6" aria-labelledby="judul-catat">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-magenta/10 text-magenta"><Stethoscope className="h-5 w-5" aria-hidden /></span>
            <div>
              <h3 id="judul-catat" className="font-display text-base font-extrabold text-ink">Catat Tindakan Kesehatan</h3>
              <p className="text-[11px] text-ink-muted">Satu tindakan untuk satu atau banyak kucing sekaligus.</p>
            </div>
          </div>
          <button type="button" onClick={() => setBuka((b) => !b)} aria-expanded={buka} className="flex items-center gap-1.5 rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
            <Plus className="h-4 w-4" aria-hidden /> {buka ? 'Tutup Formulir' : 'Catat Tindakan Baru'}
          </button>
        </div>
        {buka && <div className="mt-5 border-t border-line pt-5"><FormCatat kucing={kucing} prefill={prefill} /></div>}
      </section>

      <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-card" aria-labelledby="judul-tempo">
        <h3 id="judul-tempo" className="flex items-center gap-2 border-b border-line px-5 py-4 font-display text-base font-extrabold text-ink"><CalendarClock className="h-4 w-4 text-magenta" aria-hidden /> Pengingat Jatuh Tempo</h3>
        {daftar.length === 0 ? (
          <p className="p-6 text-xs text-ink-muted">Tidak ada tindakan yang jatuh tempo pada jendela waktu ini. Tindakan hanya muncul bila diberi tanggal jatuh tempo saat dicatat.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-bold text-ink">
                  <th scope="col" className="px-4 py-3.5">Jatuh tempo</th>
                  <th scope="col" className="px-4 py-3.5">Kucing</th>
                  <th scope="col" className="px-4 py-3.5">Tindakan</th>
                  <th scope="col" className="px-4 py-3.5">Terakhir dilakukan</th>
                  <th scope="col" className="px-4 py-3.5 text-right"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {daftar.map((j) => (
                  <tr key={j.id_kesehatan} className="transition hover:bg-cream/40">
                    <td className="px-4 py-3.5">
                      <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold ${LENCANA[j.status]}`}>{teksTempo(j)}</span>
                      <span className="mt-1 block text-[11px] text-ink-muted">{tanggalPanjang(j.jatuh_tempo)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <Link href={`/admin/kesehatan?kucing=${j.kucing.id_kucing}`} className="font-display text-sm font-bold text-ink hover:text-magenta">{j.kucing.nama_kucing}</Link>
                      <span className="block font-mono text-[11px] text-ink-muted">{j.kucing.kode_kucing}{j.kucing.lokasi ? ` · ${j.kucing.lokasi}` : ''}</span>
                    </td>
                    <td className="px-4 py-3.5"><span className="rounded border border-magenta/20 bg-magenta-50 px-2 py-0.5 text-[11px] font-bold text-magenta">{j.jenis_tindakan}</span></td>
                    <td className="px-4 py-3.5 text-ink-light">{tanggalPanjang(j.tanggal_tindakan)}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="inline-flex gap-2">
                        <Link href={`/admin/kesehatan?kucing=${j.kucing.id_kucing}`} className="inline-flex items-center gap-1 rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta"><History className="h-3.5 w-3.5" aria-hidden /> Riwayat</Link>
                        <button type="button" onClick={() => catat(j)} className="rounded-xl bg-magenta px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark">Catat</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
