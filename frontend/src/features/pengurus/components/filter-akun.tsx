'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { LABEL_PERAN } from '@/lib/peran';
import { hrefPengurus, NAMA_STATUS_AKUN, PERAN_FILTER } from '../helpers';
import { STATUS_AKUN, type FilterAkun, type MetaAkun } from '../types';

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

/** Tab peran, pilihan status, dan pencarian nama/email. Semuanya hidup di URL. */
export function FilterAkunBar({ filter, meta }: { filter: FilterAkun; meta: MetaAkun }) {
  const router = useRouter();
  const [, mulai] = useTransition();
  const [q, setQ] = useState(filter.q ?? '');
  const awal = useRef(true);
  const terbaru = useRef(filter);
  terbaru.current = filter;

  useEffect(() => {
    if (awal.current) {
      awal.current = false;
      return;
    }
    if (q.trim() === (terbaru.current.q ?? '')) return;
    const t = setTimeout(() => mulai(() => router.push(hrefPengurus(terbaru.current, { page: undefined, q: q.trim() || undefined }))), 450);
    return () => clearTimeout(t);
  }, [q, router]);

  const semua = Object.values(meta.jumlah_per_role).reduce((n, v) => n + v, 0);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card">
      <nav aria-label="Peran akun" className="flex flex-wrap gap-2">
        <Link href={hrefPengurus(filter, { role: undefined, page: undefined })} aria-current={!filter.role ? 'page' : undefined} className={pil(!filter.role)}>Semua ({semua})</Link>
        {PERAN_FILTER.map((r) => (
          <Link key={r} href={hrefPengurus(filter, { role: r, page: undefined })} aria-current={filter.role === r ? 'page' : undefined} className={pil(filter.role === r)}>
            {LABEL_PERAN[r]} ({meta.jumlah_per_role[r] ?? 0})
          </Link>
        ))}
      </nav>
      <div role="search" className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:min-w-72">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} aria-label="Cari akun" placeholder="Cari nama atau email" className="w-full rounded-xl border border-line bg-cream/30 py-2.5 pl-10 pr-3.5 text-xs text-ink placeholder:text-ink-muted/60 focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20" />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-muted">
          Status
          <select value={filter.status ?? ''} onChange={(e) => mulai(() => router.push(hrefPengurus(filter, { status: (e.target.value || undefined) as FilterAkun['status'], page: undefined })))} className="rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none">
            <option value="">Semua ({semua})</option>
            {STATUS_AKUN.map((s) => <option key={s} value={s}>{NAMA_STATUS_AKUN[s]} ({meta.jumlah_per_status[s] ?? 0})</option>)}
          </select>
        </label>
        {(filter.role || filter.status || filter.q) && <Link href="/admin/pengurus" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link>}
      </div>
    </div>
  );
}
