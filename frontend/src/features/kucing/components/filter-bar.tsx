'use client';

import { ChevronDown, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { Kampus, Lokasi } from '../types';

interface Props {
  kampus: Kampus[];
  lokasi: Lokasi[];
}

const FILTER_KEYS = ['q', 'id_kampus', 'id_lokasi', 'status', 'jenis_kelamin', 'kelompok_usia', 'status_steril'] as const;

const selectClass =
  'h-9 w-full rounded-lg border border-line bg-cream/40 px-3 text-xs font-semibold text-ink focus-visible:border-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta/20';

/** Filter katalog mengikuti prototipe: pencarian, tab kampus, pil status, dan jenis kelamin; sisanya di "Filter lainnya". */
export function FilterBar({ kampus, lokasi }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [menunggu, mulai] = useTransition();
  const [q, setQ] = useState(params.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQ(params.get('q') ?? '');
  }, [params]);

  function terapkan(perubahan: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(perubahan)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete('page');
    const qs = next.toString();
    mulai(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  function ubahPencarian(nilai: string) {
    setQ(nilai);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => terapkan({ q: nilai.trim() }), 350);
  }

  const idKampus = params.get('id_kampus') ?? '';
  const status = params.get('status') ?? '';
  const lokasiTampil = idKampus ? lokasi.filter((l) => String(l.id_kampus) === idKampus) : lokasi;
  const adaLanjutan = ['id_lokasi', 'kelompok_usia', 'status_steril', 'sort'].some((k) => params.get(k));
  const adaFilter = FILTER_KEYS.some((k) => params.get(k));

  const tabKampus = (aktif: boolean) =>
    `flex-1 rounded-lg py-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
      aktif ? 'bg-magenta text-white shadow-sm' : 'text-ink-muted hover:text-magenta'
    }`;
  const pilStatus = (aktif: boolean) =>
    `rounded-lg px-3 py-1 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
      aktif ? 'bg-magenta font-bold text-white' : 'bg-cream font-semibold text-ink hover:bg-magenta-50'
    }`;

  return (
    <form
      role="search"
      aria-busy={menunggu}
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        terapkan({ q: q.trim() });
      }}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5"
    >
      <div className="grid items-center gap-3 md:grid-cols-12">
        <div className="relative md:col-span-7">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
            <Search className="h-4 w-4" aria-hidden />
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => ubahPencarian(e.target.value)}
            placeholder="Cari nama kucing, kode kalung, atau ciri fisik..."
            aria-label="Cari kucing"
            className="w-full rounded-xl border border-line bg-cream/30 py-2.5 pl-10 pr-4 text-sm transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
          />
        </div>

        <div className="flex items-center rounded-xl border border-line bg-cream/80 p-1 md:col-span-5" role="group" aria-label="Kampus">
          <button type="button" aria-pressed={!idKampus} onClick={() => terapkan({ id_kampus: '', id_lokasi: '' })} className={tabKampus(!idKampus)}>
            Semua Kampus
          </button>
          {kampus.map((k) => (
            <button
              key={k.id_kampus}
              type="button"
              aria-pressed={idKampus === String(k.id_kampus)}
              onClick={() => terapkan({ id_kampus: String(k.id_kampus), id_lokasi: '' })}
              className={tabKampus(idKampus === String(k.id_kampus))}
            >
              {k.nama_kampus.replace(/^Kampus\s+/i, '')}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Status">
          <span className="text-xs font-bold text-ink-muted">Status:</span>
          <button type="button" aria-pressed={!status} onClick={() => terapkan({ status: '' })} className={pilStatus(!status)}>
            Semua Status
          </button>
          <button type="button" aria-pressed={status === 'Tersedia'} onClick={() => terapkan({ status: 'Tersedia' })} className={pilStatus(status === 'Tersedia')}>
            Siap Diadopsi
          </button>
          <button type="button" aria-pressed={status === 'Terdata'} onClick={() => terapkan({ status: 'Terdata' })} className={pilStatus(status === 'Terdata')}>
            Terdata Kampus
          </button>
        </div>

        <label className="flex items-center gap-2">
          <span className="text-xs font-bold text-ink-muted">Jenis Kelamin:</span>
          <select value={params.get('jenis_kelamin') ?? ''} onChange={(e) => terapkan({ jenis_kelamin: e.target.value })} className={`${selectClass} w-auto`}>
            <option value="">Semua Gender</option>
            <option value="Betina">Betina</option>
            <option value="Jantan">Jantan</option>
          </select>
        </label>
      </div>

      <details className="group border-t border-line/60 pt-3" open={adaLanjutan}>
        <summary className="flex cursor-pointer list-none items-center gap-1 text-xs font-bold text-magenta [&::-webkit-details-marker]:hidden">
          Filter lainnya
          <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-ink-muted">Lokasi</span>
            <select value={params.get('id_lokasi') ?? ''} onChange={(e) => terapkan({ id_lokasi: e.target.value })} className={selectClass}>
              <option value="">Semua lokasi</option>
              {lokasiTampil.map((l) => (
                <option key={l.id_lokasi} value={l.id_lokasi}>
                  {l.nama_lokasi}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-ink-muted">Usia</span>
            <select value={params.get('kelompok_usia') ?? ''} onChange={(e) => terapkan({ kelompok_usia: e.target.value })} className={selectClass}>
              <option value="">Semua usia</option>
              <option value="Kitten">Kitten</option>
              <option value="Remaja">Remaja</option>
              <option value="Dewasa">Dewasa</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-ink-muted">Sterilisasi</span>
            <select value={params.get('status_steril') ?? ''} onChange={(e) => terapkan({ status_steril: e.target.value })} className={selectClass}>
              <option value="">Semua</option>
              <option value="Sudah">Sudah steril</option>
              <option value="Belum">Belum steril</option>
              <option value="Tidak Diketahui">Belum diketahui</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-ink-muted">Urutkan</span>
            <select value={params.get('sort') ?? ''} onChange={(e) => terapkan({ sort: e.target.value })} className={selectClass}>
              <option value="">Nama (A–Z)</option>
              <option value="terbaru">Terbaru</option>
            </select>
          </label>
        </div>
      </details>

      {adaFilter && (
        <div className="-mt-1">
          <button
            type="button"
            onClick={() => {
              setQ('');
              const next = new URLSearchParams();
              if (params.get('view')) next.set('view', params.get('view')!);
              mulai(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
            }}
            className="rounded-full bg-magenta px-5 py-2 text-xs font-bold text-white transition hover:bg-magenta-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2"
          >
            Reset Filter
          </button>
        </div>
      )}
    </form>
  );
}
