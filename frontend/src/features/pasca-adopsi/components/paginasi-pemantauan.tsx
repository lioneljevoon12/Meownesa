import Link from 'next/link';
import type { FilterPemantauan, MetaPemantauan } from '../types';
import { hrefPemantauan } from '../url';

export function PaginasiPemantauan({ filter, meta }: { filter: FilterPemantauan; meta: MetaPemantauan }) {
  if (meta.halaman_akhir <= 1) return null;
  const kelas = 'rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-cream';
  return (
    <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
      {meta.halaman > 1 ? <Link href={hrefPemantauan(filter, { page: meta.halaman - 1 })} className={kelas}>← Sebelumnya</Link> : <span />}
      <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} adopsi</span>
      {meta.halaman < meta.halaman_akhir ? <Link href={hrefPemantauan(filter, { page: meta.halaman + 1 })} className={kelas}>Berikutnya →</Link> : <span />}
    </nav>
  );
}
