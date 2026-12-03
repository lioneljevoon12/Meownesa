import { MapPin } from 'lucide-react';
import Link from 'next/link';
import { formatUsia } from '@/lib/format';
import type { Kucing } from '../types';
import { CatPhoto } from './cat-photo';
import { StatusBadge } from './status-badge';

export function CatCard({ kucing: k }: { kucing: Kucing }) {
  const meta = [k.jenis_kelamin, k.kelompok_usia, formatUsia(k.perkiraan_usia_bulan)].filter(Boolean).join(' · ');

  return (
    <Link
      href={`/kucing/${k.id_kucing}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:border-line-dark hover:shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <CatPhoto src={k.foto_utama} alt={k.nama_kucing} className="h-full w-full transition duration-300 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate font-display text-lg font-semibold text-ink">{k.nama_kucing}</h3>
          <span className="shrink-0 font-mono text-xs tabular-nums text-ink-muted">{k.kode_kucing}</span>
        </div>
        {meta && <p className="text-sm text-ink-light">{meta}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
          <StatusBadge status={k.status_kucing} label={k.status_label} />
          {k.lokasi && (
            <span className="flex min-w-0 items-center gap-1 text-xs text-ink-muted">
              <MapPin size={14} strokeWidth={1.5} className="shrink-0" aria-hidden />
              <span className="truncate">{k.lokasi.nama_lokasi}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
