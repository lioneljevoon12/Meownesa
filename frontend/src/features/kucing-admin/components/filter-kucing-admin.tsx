'use client';

import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { Kampus } from '@/features/kucing/types';
import { hrefKucing } from '../url';
import { STATUS_KUCING, type FilterKucingAdmin } from '../types';

const kelasPilih = 'rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

/** Filter di URL: pilihan diterapkan langsung, pencarian setelah berhenti mengetik sebentar. */
export function FilterKucingAdminBar({ filter, kampus }: { filter: FilterKucingAdmin; kampus: Kampus[] }) {
  const router = useRouter();
  const [menunggu, mulai] = useTransition();
  const [q, setQ] = useState(filter.q ?? '');
  const awal = useRef(true);
  const lewati = useRef(false);
  const terbaru = useRef(filter);
  terbaru.current = filter;

  const terapkan = (ubah: Partial<FilterKucingAdmin>) => mulai(() => router.push(hrefKucing(filter, { page: undefined, ...ubah })));

  useEffect(() => {
    if (awal.current) {
      awal.current = false;
      return;
    }
    if (lewati.current) {
      lewati.current = false;
      return;
    }
    if (q.trim() === (terbaru.current.q ?? '')) return;
    const t = setTimeout(() => mulai(() => router.push(hrefKucing(terbaru.current, { page: undefined, q: q.trim() || undefined }))), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const adaFilter = !!(filter.q || filter.id_kampus || filter.status || filter.jenis_kelamin || filter.status_steril);

  return (
    <div role="search" aria-busy={menunggu} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card md:flex-row md:flex-wrap md:items-center">
      <div className="relative min-w-0 flex-1 md:min-w-64">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={100}
          aria-label="Cari kucing"
          placeholder="Cari nama, kode, lokasi"
          className="w-full rounded-xl border border-line bg-cream/30 py-2 pl-9 pr-3 text-xs text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
        />
      </div>
      <select aria-label="Kampus" value={filter.id_kampus ?? ''} onChange={(e) => terapkan({ id_kampus: e.target.value || undefined })} className={kelasPilih}>
        <option value="">Semua Kampus</option>
        {kampus.map((k) => <option key={k.id_kampus} value={k.id_kampus}>{k.nama_kampus}</option>)}
      </select>
      <select aria-label="Status" value={filter.status ?? ''} onChange={(e) => terapkan({ status: e.target.value || undefined })} className={kelasPilih}>
        <option value="">Semua Status</option>
        {STATUS_KUCING.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select aria-label="Jenis kelamin" value={filter.jenis_kelamin ?? ''} onChange={(e) => terapkan({ jenis_kelamin: e.target.value || undefined })} className={kelasPilih}>
        <option value="">Semua Gender</option>
        <option value="Jantan">Jantan</option>
        <option value="Betina">Betina</option>
      </select>
      <select aria-label="Status steril" value={filter.status_steril ?? ''} onChange={(e) => terapkan({ status_steril: e.target.value || undefined })} className={kelasPilih}>
        <option value="">Semua Steril</option>
        <option value="Sudah">Sudah Steril</option>
        <option value="Belum">Belum Steril</option>
        <option value="Tidak Diketahui">Steril Belum Diketahui</option>
      </select>
      {adaFilter && (
        <button type="button" onClick={() => { lewati.current = q !== ''; setQ(''); mulai(() => router.push(hrefKucing({ tampilan: filter.tampilan }))); }} className="inline-flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
          <X className="h-3.5 w-3.5" aria-hidden /> Hapus filter
        </button>
      )}
    </div>
  );
}
