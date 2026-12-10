'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { NAMA_STATUS } from '../helpers';
import { KATEGORI_ARTIKEL, STATUS_ARTIKEL, type FilterArtikelAdmin, type MetaArtikelAdmin } from '../types';
import { hrefArtikelAdmin } from '../url';

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

/** Tab status (jumlah mengikuti filter lain), kategori, dan pencarian judul. Semuanya hidup di URL. */
export function FilterArtikelBar({ filter, meta }: { filter: FilterArtikelAdmin; meta: MetaArtikelAdmin }) {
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
    const t = setTimeout(() => mulai(() => router.push(hrefArtikelAdmin(terbaru.current, { page: undefined, q: q.trim() || undefined }))), 450);
    return () => clearTimeout(t);
  }, [q, router]);

  const j = meta.jumlah_per_status;
  const semua = Object.values(j).reduce((n, v) => n + v, 0);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card">
      <nav aria-label="Status artikel" className="flex flex-wrap gap-2">
        <Link href={hrefArtikelAdmin(filter, { status: undefined, page: undefined })} aria-current={!filter.status ? 'page' : undefined} className={pil(!filter.status)}>Semua ({semua})</Link>
        {STATUS_ARTIKEL.map((s) => (
          <Link key={s} href={hrefArtikelAdmin(filter, { status: s, page: undefined })} aria-current={filter.status === s ? 'page' : undefined} className={pil(filter.status === s)}>{NAMA_STATUS[s]} ({j[s] ?? 0})</Link>
        ))}
      </nav>
      <div role="search" className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:min-w-72">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} aria-label="Cari artikel" placeholder="Cari judul atau isi artikel" className="w-full rounded-xl border border-line bg-cream/30 py-2 pl-9 pr-3 text-xs text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20" />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-muted">
          Kategori
          <select value={filter.kategori ?? ''} onChange={(e) => mulai(() => router.push(hrefArtikelAdmin(filter, { kategori: e.target.value || undefined, page: undefined })))} className="rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20">
            <option value="">Semua</option>
            {KATEGORI_ARTIKEL.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        {(filter.status || filter.kategori || filter.q) && <Link href="/admin/artikel" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link>}
      </div>
    </div>
  );
}
