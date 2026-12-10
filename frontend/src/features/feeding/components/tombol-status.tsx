'use client';

import { Check, Clock, X } from 'lucide-react';
import type { StatusPemberian } from '../types';

const GAYA: Record<StatusPemberian, { label: string; aktif: string; ikon: typeof Check }> = {
  Tuntas: { label: 'Tuntas', aktif: 'border-emerald-700 bg-emerald-600 text-white', ikon: Check },
  Belum: { label: 'Belum', aktif: 'border-coral bg-coral text-white', ikon: X },
  Terjadwal: { label: 'Terjadwal', aktif: 'border-sun-dark bg-sun text-ink', ikon: Clock },
};

interface Props {
  nilai: StatusPemberian | null;
  pilihan: readonly StatusPemberian[];
  nonaktif?: boolean;
  /** Mengetuk pilihan yang sedang aktif menghapus catatan. */
  onPilih: (s: StatusPemberian | null) => void;
  label: string;
}

/** Tombol bergaya segmen berukuran besar (target ketuk 40px) agar nyaman dipakai dari ponsel di lapangan. */
export function TombolStatus({ nilai, pilihan, nonaktif, onPilih, label }: Props) {
  return (
    <div role="group" aria-label={label} className="flex gap-1.5">
      {pilihan.map((s) => {
        const g = GAYA[s];
        const aktif = nilai === s;
        const Ikon = g.ikon;
        return (
          <button
            key={s}
            type="button"
            aria-pressed={aktif}
            disabled={nonaktif}
            onClick={() => onPilih(aktif ? null : s)}
            className={`flex h-10 min-w-[4.5rem] flex-1 items-center justify-center gap-1 rounded-xl border text-xs font-bold transition disabled:opacity-60 ${aktif ? g.aktif : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`}
          >
            <Ikon className="h-3.5 w-3.5" aria-hidden /> {g.label}
          </button>
        );
      })}
    </div>
  );
}
