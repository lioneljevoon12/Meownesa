'use client';

import { Search, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { Kampus, Lokasi } from '../types';

interface Props {
  kampus: Kampus[];
  lokasi: Lokasi[];
}

const FILTER_KEYS = ['q', 'id_kampus', 'id_lokasi', 'status', 'jenis_kelamin', 'kelompok_usia', 'status_steril', 'sort'] as const;

const selectClass =
  'h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta';

export function FilterBar({ kampus, lokasi }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [menunggu, mulai] = useTransition();
  const [q, setQ] = useState(params.get('q') ?? '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ikuti perubahan URL dari luar (mis. tombol kembali atau "Hapus filter").
  useEffect(() => {
    setQ(params.get('q') ?? '');
  }, [params]);

  function terapkan(perubahan: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(perubahan)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    // Setiap perubahan filter kembali ke halaman pertama.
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
  const lokasiTampil = idKampus ? lokasi.filter((l) => String(l.id_kampus) === idKampus) : lokasi;
  const adaFilter = FILTER_KEYS.some((k) => k !== 'sort' && params.get(k));

  return (
    <form
      role="search"
      aria-busy={menunggu}
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        terapkan({ q: q.trim() });
      }}
      className="rounded-2xl border border-line bg-white p-4"
    >
      <div className="relative">
        <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => ubahPencarian(e.target.value)}
          placeholder="Cari nama atau kode"
          aria-label="Cari kucing"
          className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Pilihan label="Kampus" nilai={idKampus} onChange={(v) => terapkan({ id_kampus: v, id_lokasi: '' })}>
          <option value="">Semua kampus</option>
          {kampus.map((k) => (
            <option key={k.id_kampus} value={k.id_kampus}>
              {k.nama_kampus}
            </option>
          ))}
        </Pilihan>
        <Pilihan label="Lokasi" nilai={params.get('id_lokasi') ?? ''} onChange={(v) => terapkan({ id_lokasi: v })}>
          <option value="">Semua lokasi</option>
          {lokasiTampil.map((l) => (
            <option key={l.id_lokasi} value={l.id_lokasi}>
              {l.nama_lokasi}
            </option>
          ))}
        </Pilihan>
        <Pilihan label="Status" nilai={params.get('status') ?? ''} onChange={(v) => terapkan({ status: v })}>
          <option value="">Semua status</option>
          <option value="Tersedia">Siap diadopsi</option>
          <option value="Terdata">Terdata kampus</option>
        </Pilihan>
        <Pilihan label="Jenis kelamin" nilai={params.get('jenis_kelamin') ?? ''} onChange={(v) => terapkan({ jenis_kelamin: v })}>
          <option value="">Semua</option>
          <option value="Jantan">Jantan</option>
          <option value="Betina">Betina</option>
        </Pilihan>
        <Pilihan label="Usia" nilai={params.get('kelompok_usia') ?? ''} onChange={(v) => terapkan({ kelompok_usia: v })}>
          <option value="">Semua usia</option>
          <option value="Kitten">Kitten</option>
          <option value="Remaja">Remaja</option>
          <option value="Dewasa">Dewasa</option>
        </Pilihan>
        <Pilihan label="Steril" nilai={params.get('status_steril') ?? ''} onChange={(v) => terapkan({ status_steril: v })}>
          <option value="">Semua</option>
          <option value="Sudah">Sudah steril</option>
          <option value="Belum">Belum steril</option>
          <option value="Tidak Diketahui">Belum diketahui</option>
        </Pilihan>
        <Pilihan label="Urutkan" nilai={params.get('sort') ?? ''} onChange={(v) => terapkan({ sort: v })}>
          <option value="">Nama (A–Z)</option>
          <option value="terbaru">Terbaru</option>
        </Pilihan>

        {adaFilter && (
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setQ('');
                mulai(() => router.replace(pathname, { scroll: false }));
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-magenta transition hover:bg-magenta-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
            >
              <X size={16} strokeWidth={1.5} aria-hidden />
              Hapus filter
            </button>
          </div>
        )}
      </div>
    </form>
  );
}

function Pilihan({ label, nilai, onChange, children }: { label: string; nilai: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-ink-muted">{label}</span>
      <select value={nilai} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        {children}
      </select>
    </label>
  );
}
