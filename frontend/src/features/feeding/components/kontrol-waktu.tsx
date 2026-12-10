'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import type { FilterFeeding } from '../types';
import { hrefFeeding } from '../url';

/** Pemilih tanggal atau bulan yang memindahkan URL; dipakai di atas papan harian, matriks, dan rekap. */
export function PilihWaktu({ filter, jenis }: { filter: FilterFeeding; jenis: 'date' | 'month' }) {
  const router = useRouter();
  const [, mulai] = useTransition();

  return (
    <input
      type={jenis}
      value={jenis === 'date' ? filter.tanggal : filter.bulan}
      min={jenis === 'date' ? '2020-01-01' : '2020-01'}
      aria-label={jenis === 'date' ? 'Pilih tanggal' : 'Pilih bulan'}
      onChange={(e) => {
        const v = e.target.value;
        if (!v) return;
        mulai(() => router.push(hrefFeeding(filter, jenis === 'date' ? { tanggal: v } : { bulan: v })));
      }}
      className="rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-bold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
    />
  );
}

export function PilihLokasi({ filter, lokasi }: { filter: FilterFeeding; lokasi: { id_lokasi: number; nama_lokasi: string }[] }) {
  const router = useRouter();
  const [, mulai] = useTransition();

  return (
    <select
      aria-label="Filter lokasi"
      value={filter.lokasi ?? ''}
      onChange={(e) => mulai(() => router.push(hrefFeeding(filter, { lokasi: e.target.value ? Number(e.target.value) : undefined })))}
      className="rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
    >
      <option value="">Semua lokasi</option>
      {lokasi.map((l) => <option key={l.id_lokasi} value={l.id_lokasi}>{l.nama_lokasi}</option>)}
    </select>
  );
}
