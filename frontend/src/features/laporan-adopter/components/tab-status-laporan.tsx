import Link from 'next/link';
import { NAMA_LAPORAN, STATUS_LAPORAN, type FilterLaporan, type MetaLaporan } from '../types';
import { hrefLaporan } from '../url';

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

export function TabStatusLaporan({ filter, meta }: { filter: FilterLaporan; meta: MetaLaporan }) {
  const j = meta.jumlah_per_status;
  const semua = Object.values(j).reduce((n, v) => n + v, 0);
  return (
    <nav aria-label="Status laporan" className="flex flex-wrap gap-2">
      {STATUS_LAPORAN.map((s) => (
        <Link key={s} href={hrefLaporan(filter, { status: s, page: undefined })} aria-current={filter.status === s ? 'page' : undefined} className={pil(filter.status === s)}>
          {NAMA_LAPORAN[s]} ({j[s] ?? 0})
        </Link>
      ))}
      <Link href={hrefLaporan(filter, { status: 'semua', page: undefined })} aria-current={filter.status === 'semua' ? 'page' : undefined} className={pil(filter.status === 'semua')}>Semua ({semua})</Link>
    </nav>
  );
}
