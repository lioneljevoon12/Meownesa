'use client';

import { Check, ChevronDown, CircleHelp, Search, Tag } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { labelLokasi, labelSteril, labelUsia, simbolGender } from '@/features/kucing/helpers';
import type { Kucing } from '@/features/kucing/types';
import { CatPhoto } from '@/features/kucing/components/cat-photo';

interface Props {
  kucing: Kucing[];
  terpilihId: number | null;
  onPilih: (id: number) => void;
  galat?: string;
}

const teksCari = (k: Kucing) =>
  [k.nama_kucing, k.kode_kucing, k.jenis_kelamin, k.warna_bulu, k.lokasi?.nama_kampus, k.lokasi?.nama_lokasi].filter(Boolean).join(' ').toLowerCase();

const warnaGender = (k: Kucing) => (k.jenis_kelamin === 'Jantan' ? 'bg-blue-50 text-blue-700' : 'bg-magenta-50 text-magenta');

/** Langkah 1 formulir: kartu pratinjau kucing terpilih + kotak pencarian untuk memilih kucing lain (mengikuti prototipe apply.html). */
export function PilihKucing({ kucing, terpilihId, onPilih, galat }: Props) {
  const terpilih = kucing.find((k) => k.id_kucing === terpilihId) ?? null;
  const [buka, setBuka] = useState(false);
  const [kata, setKata] = useState('');
  const pembungkus = useRef<HTMLDivElement>(null);
  const idDaftar = useId();

  const hasil = useMemo(() => {
    const q = kata.toLowerCase().trim();
    return q ? kucing.filter((k) => teksCari(k).includes(q)) : kucing;
  }, [kucing, kata]);

  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e: MouseEvent) => {
      if (pembungkus.current && !pembungkus.current.contains(e.target as Node)) setBuka(false);
    };
    document.addEventListener('mousedown', klikLuar);
    return () => document.removeEventListener('mousedown', klikLuar);
  }, [buka]);

  function pilih(id: number) {
    onPilih(id);
    setBuka(false);
    setKata('');
  }

  return (
    <div>
      {terpilih && (
        <div className="mb-4 flex flex-col items-center gap-4 rounded-2xl border border-line bg-cream p-4 sm:flex-row">
          <CatPhoto src={terpilih.foto_utama} alt={`Foto ${terpilih.nama_kucing}`} className="h-24 w-24 flex-shrink-0 rounded-xl border border-line shadow-sm sm:h-28 sm:w-28" />
          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h4 className="font-display text-lg font-extrabold text-ink">{terpilih.nama_kucing}</h4>
              {terpilih.jenis_kelamin && <span className={`rounded-md border border-magenta/20 px-2 py-0.5 text-xs font-bold ${warnaGender(terpilih)}`}>{terpilih.jenis_kelamin}</span>}
              <span className="rounded-md bg-sun px-2 py-0.5 text-xs font-bold text-ink">Siap Diadopsi</span>
            </div>
            <p className="mt-1 text-xs text-ink-muted">{[labelUsia(terpilih), labelLokasi(terpilih)].filter(Boolean).join(' • ')}</p>
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs font-medium text-ink-light sm:justify-start">
              <Tag className="h-3.5 w-3.5 text-magenta" aria-hidden />
              <span>
                Kalung: {terpilih.kode_kucing}
                {labelSteril(terpilih) === 'Sudah Steril' && ' • Sudah Steril'}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="relative" ref={pembungkus}>
        <label htmlFor="cari-kucing" className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink">
          <span>Cari &amp; Pilih Kucing Lain:</span>
          <span className="text-[11px] font-normal text-magenta">Ketik nama, kampus, atau jenis kelamin</span>
        </label>

        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
            <Search className="h-4 w-4" aria-hidden />
          </span>
          <input
            id="cari-kucing"
            type="text"
            role="combobox"
            aria-expanded={buka}
            aria-controls={idDaftar}
            aria-invalid={galat ? true : undefined}
            autoComplete="off"
            placeholder="Ketik nama kucing, lokasi, atau jenis kelamin..."
            value={buka ? kata : terpilih ? `${terpilih.nama_kucing}${labelLokasi(terpilih) ? ` (${labelLokasi(terpilih)})` : ''}` : ''}
            onFocus={() => setBuka(true)}
            onChange={(e) => {
              setKata(e.target.value);
              setBuka(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setBuka(false);
              if (e.key === 'Enter' && buka) {
                e.preventDefault();
                if (hasil[0]) pilih(hasil[0].id_kucing);
              }
            }}
            className={`w-full cursor-pointer rounded-xl border bg-cream/30 py-2.5 pl-10 pr-10 text-xs font-semibold text-ink transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20 ${galat ? 'border-coral' : 'border-line'}`}
          />
          <button
            type="button"
            onClick={() => setBuka((b) => !b)}
            aria-label={buka ? 'Tutup daftar kucing' : 'Buka daftar kucing'}
            className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-ink-muted transition hover:text-magenta"
          >
            <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${buka ? 'rotate-180' : ''}`} aria-hidden />
          </button>
        </div>

        {buka && (
          <div id={idDaftar} role="listbox" className="absolute left-0 right-0 z-30 mt-1.5 flex max-h-64 flex-col gap-1.5 divide-y divide-line/40 overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-xl">
            {hasil.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-ink-muted">
                <CircleHelp className="mx-auto mb-1 h-5 w-5 text-ink-muted/60" aria-hidden />
                Tidak ada kucing yang sesuai pencarian &ldquo;<strong>{kata}</strong>&rdquo;.
              </div>
            ) : (
              hasil.map((k) => {
                const aktif = k.id_kucing === terpilihId;
                return (
                  <button
                    key={k.id_kucing}
                    type="button"
                    role="option"
                    aria-selected={aktif}
                    onClick={() => pilih(k.id_kucing)}
                    className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition ${aktif ? 'border border-magenta/30 bg-magenta/10' : 'hover:bg-cream/60'}`}
                  >
                    <CatPhoto src={k.foto_utama} alt="" className="h-11 w-11 flex-shrink-0 rounded-lg border border-line" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-display text-xs font-bold text-ink">{k.nama_kucing}</span>
                        {k.jenis_kelamin && <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${warnaGender(k)}`}>{simbolGender(k)?.slice(2)}</span>}
                        {labelUsia(k) && <span className="hidden text-[10px] text-ink-muted sm:inline">• {labelUsia(k)}</span>}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-ink-muted">{k.lokasi ? `${k.lokasi.nama_kampus} — ${k.lokasi.nama_lokasi}` : 'Lokasi belum dicatat'}</div>
                    </div>
                    {aktif && <Check className="h-4 w-4 flex-shrink-0 text-magenta" aria-hidden />}
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>
      {galat && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat}</p>}
    </div>
  );
}
