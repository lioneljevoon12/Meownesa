import { CircleCheck, TriangleAlert } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { tautanRujukan } from '../api';
import type { LevelPeringatan, Peringatan } from '../types';

const GAYA: Record<LevelPeringatan, { kotak: string; ikon: string; label: string; labelKelas: string; tombol: string }> = {
  penting: {
    kotak: 'border-coral/30 bg-coral/10',
    ikon: 'bg-coral text-white',
    label: 'PERLU SEGERA',
    labelKelas: 'text-coral',
    tombol: 'bg-coral text-white hover:bg-coral/90',
  },
  peringatan: {
    kotak: 'border-sun/40 bg-sun/15',
    ikon: 'bg-sun text-ink border border-sun-dark/20',
    label: 'PERINGATAN',
    labelKelas: 'text-ink',
    tombol: 'border border-line bg-white text-ink hover:bg-magenta hover:text-white',
  },
  info: {
    kotak: 'border-line bg-white',
    ikon: 'bg-magenta-50 text-magenta border border-magenta/15',
    label: 'INFORMASI',
    labelKelas: 'text-magenta',
    tombol: 'border border-line bg-cream text-ink hover:bg-magenta hover:text-white',
  },
};

/** Peringatan operasional dari backend (hanya yang jumlahnya > 0, paling penting di atas). Tiap kartu menuju daftarnya. */
export function PeringatanOperasional({ peringatan }: { peringatan: Peringatan[] }) {
  if (peringatan.length === 0) {
    return (
      <div role="status" className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
        <CircleCheck className="h-5 w-5 flex-shrink-0" aria-hidden />
        Tidak ada hal yang perlu ditindaklanjuti saat ini.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {peringatan.map((p) => {
        const g = GAYA[p.level];
        return (
          <div key={p.kode} className={`relative flex items-start justify-between gap-4 overflow-hidden rounded-2xl border p-4 sm:p-5 ${g.kotak}`}>
            <Image src="/images/icon-head.png" alt="" width={80} height={80} className="pointer-events-none absolute -bottom-3 -right-3 h-20 w-20 select-none object-contain opacity-15" />
            <div className="relative z-10 flex items-start gap-3.5">
              <span className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl shadow-sm ${g.ikon}`}>
                <TriangleAlert className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <span className={`block text-[10px] font-extrabold uppercase tracking-wider ${g.labelKelas}`}>{g.label}</span>
                <p className="mt-0.5 text-sm font-bold text-ink">{p.pesan}</p>
              </div>
            </div>
            <Link href={tautanRujukan(p.rujukan)} className={`relative z-10 flex-shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold shadow-sm transition ${g.tombol}`}>
              Lihat →
            </Link>
          </div>
        );
      })}
    </div>
  );
}
