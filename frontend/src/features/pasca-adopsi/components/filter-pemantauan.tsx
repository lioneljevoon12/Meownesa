'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { NAMA_PEMANTAUAN } from '../helpers';
import { KONDISI, STATUS_PEMANTAUAN, type FilterPemantauan, type Kondisi, type MetaPemantauan } from '../types';
import { hrefPemantauan } from '../url';

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

/** Tab status (jumlahnya tidak terpengaruh filter), pencarian, kondisi, dan urutan. Semuanya hidup di URL. */
export function FilterPemantauanBar({ filter, meta }: { filter: FilterPemantauan; meta: MetaPemantauan }) {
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
    const t = setTimeout(() => mulai(() => router.push(hrefPemantauan(terbaru.current, { page: undefined, q: q.trim() || undefined }))), 450);
    return () => clearTimeout(t);
  }, [q, router]);

  const jumlah = meta.jumlah_per_status;
  const semua = Object.values(jumlah).reduce((n, v) => n + v, 0);
  const pilih = 'rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card">
      <nav aria-label="Status pemantauan" className="flex flex-wrap gap-2">
        <Link href={hrefPemantauan(filter, { status: undefined, page: undefined })} aria-current={!filter.status ? 'page' : undefined} className={pil(!filter.status)}>Semua ({semua})</Link>
        {STATUS_PEMANTAUAN.map((s) => (
          <Link key={s} href={hrefPemantauan(filter, { status: s, page: undefined })} aria-current={filter.status === s ? 'page' : undefined} className={pil(filter.status === s)}>
            {NAMA_PEMANTAUAN[s]} ({jumlah[s] ?? 0})
          </Link>
        ))}
      </nav>
      <div role="search" className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:min-w-72">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} aria-label="Cari pemantauan" placeholder="Cari kucing, kode, adopter, email, WhatsApp" className="w-full rounded-xl border border-line bg-cream/30 py-2 pl-9 pr-3 text-xs text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20" />
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-muted">
          Kondisi
          <select value={filter.kondisi ?? ''} onChange={(e) => mulai(() => router.push(hrefPemantauan(filter, { kondisi: (e.target.value || undefined) as Kondisi | undefined, page: undefined })))} className={pilih}>
            <option value="">Semua</option>
            {KONDISI.map((k) => <option key={k} value={k}>{k}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-xs font-bold text-ink-muted">
          Urutkan
          <select value={filter.sort ?? ''} onChange={(e) => mulai(() => router.push(hrefPemantauan(filter, { sort: (e.target.value || undefined) as FilterPemantauan['sort'], page: undefined })))} className={pilih}>
            <option value="">Paling mendesak</option>
            <option value="terbaru">Serah terima terbaru</option>
            <option value="terlama">Serah terima terlama</option>
          </select>
        </label>
        {(filter.status || filter.kondisi || filter.q || filter.sort) && <Link href="/admin/pasca-adopsi" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link>}
      </div>
    </div>
  );
}
