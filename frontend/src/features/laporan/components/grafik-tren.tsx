'use client';

import { useState } from 'react';
import { METRIK_TREN, namaBulan, persen } from '../helpers';
import type { TitikTren } from '../types';

const L = 720;
const T = 200;
const KIRI = 36;
const BAWAH = 24;
const ATAS = 10;

/** Skala sumbu: empat bagian sama besar dengan langkah 1, 2, 5 atau 10 kali pangkat sepuluh, supaya garis bantu bernilai bulat. */
function skala(maks: number, persenSatuan: boolean): number {
  if (persenSatuan) return 100;
  const mentah = Math.max(1, maks / 4);
  const pangkat = 10 ** Math.floor(Math.log10(mentah));
  const langkah = [1, 2, 5, 10].map((k) => k * pangkat).find((k) => k >= mentah) ?? 10 * pangkat;
  return langkah * 4;
}

/**
 * Grafik batang tren bulanan. Satu metrik per tampilan agar skalanya jujur; bulan yang dipilih berwarna aksen,
 * bulan lain netral. Tabel lengkap semua metrik ada di bawahnya (dan ikut tercetak).
 */
export function GrafikTren({ data, terpilih }: { data: TitikTren[]; terpilih: string }) {
  const [kunci, setKunci] = useState(METRIK_TREN[0].kunci);
  const m = METRIK_TREN.find((x) => x.kunci === kunci) ?? METRIK_TREN[0];
  const nilai = data.map((d) => d[m.kunci] as number | null);
  const maks = skala(Math.max(0, ...nilai.map((n) => n ?? 0)), m.satuan === 'persen');
  const lebar = (L - KIRI) / data.length;
  const tinggi = T - BAWAH - ATAS;
  const label = (n: number | null) => (m.satuan === 'persen' ? persen(n) : n === null ? '-' : String(n));
  const langkahLabel = Math.ceil(data.length / 12);
  const garis = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div>
      <div role="tablist" aria-label="Metrik tren" className="mb-3 flex flex-wrap gap-1.5 print:hidden">
        {METRIK_TREN.map((x) => (
          <button key={x.kunci} type="button" role="tab" aria-selected={x.kunci === kunci} onClick={() => setKunci(x.kunci)} className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${x.kunci === kunci ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-light hover:border-magenta hover:text-magenta'}`}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="mb-1 hidden text-xs font-bold text-ink print:block">{m.label}</p>

      <svg viewBox={`0 0 ${L} ${T}`} role="img" aria-label={`Grafik ${m.label} per bulan, ${data.length} bulan terakhir`} className="h-auto w-full">
        {garis.map((g) => {
          const y = ATAS + tinggi * (1 - g);
          return (
            <g key={g}>
              <line x1={KIRI} x2={L} y1={y} y2={y} className="stroke-line" strokeWidth={1} />
              <text x={KIRI - 6} y={y + 3} textAnchor="end" className="fill-ink-muted font-mono" fontSize={9}>
                {m.satuan === 'persen' ? `${g * 100}%` : Math.round(maks * g)}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const n = nilai[i];
          const h = n === null ? 0 : (n / maks) * tinggi;
          const x = KIRI + i * lebar + lebar * 0.2;
          const w = lebar * 0.6;
          const sorot = d.bulan === terpilih;
          return (
            <g key={d.bulan}>
              <title>{`${namaBulan(d.bulan)}: ${label(n)}`}</title>
              {n !== null && h > 0 && <rect x={x} y={ATAS + tinggi - h} width={w} height={h} rx={2} className={sorot ? 'fill-magenta' : 'fill-ink/25'} />}
              {n === 0 && <rect x={x} y={ATAS + tinggi - 1.5} width={w} height={1.5} className="fill-ink/25" />}
              {i % langkahLabel === 0 && (
                <text x={x + w / 2} y={T - 8} textAnchor="middle" className={`font-mono ${sorot ? 'fill-magenta' : 'fill-ink-muted'}`} fontSize={9}>
                  {namaBulan(d.bulan, true).split(' ')[0]}
                  {(i === 0 || d.bulan.endsWith('-01')) && ` ${d.bulan.slice(2, 4)}`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-1 text-[11px] text-ink-muted">Batang berwarna adalah bulan yang dilihat. Bulan berjalan belum final.</p>
    </div>
  );
}
