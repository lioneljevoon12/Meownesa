'use client';

import { CircleAlert } from 'lucide-react';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { hariSingkat, statusBolehUntuk } from '../tanggal';
import type { KucingFeeding, PemberianMakan, StatusPemberian } from '../types';
import { kunci, useFeeding } from '../use-feeding';

interface Props {
  hari: string[];
  hariIni: string;
  idLokasi: number;
  kucing: KucingFeeding[];
  awal: PemberianMakan[];
}

const WARNA: Record<StatusPemberian, string> = {
  Tuntas: 'border-emerald-700 bg-emerald-600 text-white',
  Belum: 'border-coral bg-coral text-white',
  Terjadwal: 'border-sun-dark bg-sun text-ink',
};

/** Matriks bulanan per lokasi seperti spreadsheet presensi: baris = tanggal, kolom = kucing, sel = status. */
export function MatriksBulanan({ hari, hariIni, idLokasi, kucing, awal }: Props) {
  const { peta, sibuk, galat, atur } = useFeeding(awal);
  const kolom: (KucingFeeding | null)[] = kucing.length ? kucing : [null];
  const adaGalat = Object.entries(galat);

  return (
    <div className="flex flex-col gap-3">
      {adaGalat.length > 0 && (
        <p role="alert" className="flex items-start gap-1.5 rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs font-semibold text-coral">
          <CircleAlert className="mt-px h-4 w-4 flex-shrink-0" aria-hidden />
          {adaGalat.map(([k, v]) => `${k.split('|')[0]}: ${v}`).join(' · ')}
        </p>
      )}
      <div className="max-h-[640px] overflow-auto rounded-2xl border border-line">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-20">
            <tr className="bg-magenta text-white">
              <th scope="col" className="sticky left-0 z-30 w-32 bg-magenta-dark p-3 text-center font-display text-xs font-extrabold text-sun">Tanggal</th>
              {kolom.map((k) => (
                <th key={k?.id_kucing ?? 0} scope="col" className="min-w-[10rem] border-l border-white/15 p-3 align-middle">
                  <span className="flex items-center gap-2.5">
                    {k ? <CatPhoto src={k.foto_utama} alt="" className="h-9 w-9 flex-shrink-0 rounded-lg border border-white/30" /> : null}
                    <span className="min-w-0 text-left">
                      <strong className="block truncate font-display text-sm font-extrabold">{k?.nama_kucing ?? 'Seluruh titik'}</strong>
                      <span className="font-mono text-[10px] font-normal text-white/80">{k?.kode_kucing ?? 'tanpa kucing terdata'}</span>
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {hari.map((tgl) => {
              const hariIniBaris = tgl === hariIni;
              const pilihan = statusBolehUntuk(tgl, hariIni);
              return (
                <tr key={tgl} className={hariIniBaris ? 'bg-magenta-50' : tgl > hariIni ? 'bg-cream/30' : 'bg-white'}>
                  <th scope="row" className={`sticky left-0 z-10 border-r border-t border-line px-3 py-2 text-center font-mono text-[11px] font-bold ${hariIniBaris ? 'bg-magenta text-white' : 'bg-cream text-ink'}`}>
                    {tgl.slice(8)}/{tgl.slice(5, 7)} <span className="font-sans font-normal opacity-70">{hariSingkat(tgl)}</span>
                    {hariIniBaris && <span className="block text-[9px] font-extrabold text-sun">HARI INI</span>}
                  </th>
                  {kolom.map((k) => {
                    const t = { tanggal: tgl, id_lokasi: idLokasi, id_kucing: k?.id_kucing ?? null };
                    const kk = kunci(t);
                    const nilai = peta.get(kk)?.status ?? '';
                    const label = `${k?.nama_kucing ?? 'Seluruh titik'}, ${tgl}`;
                    return (
                      <td key={kk} className="border-l border-t border-line px-2 py-1.5 text-center">
                        <select
                          aria-label={label}
                          value={nilai}
                          disabled={sibuk.has(kk)}
                          onChange={(e) => atur(t, (e.target.value || null) as StatusPemberian | null)}
                          className={`w-full max-w-[9rem] cursor-pointer rounded-full border px-2 py-1.5 text-center text-xs font-bold transition disabled:opacity-60 ${nilai ? WARNA[nilai as StatusPemberian] : 'border-line bg-white text-ink-muted hover:border-magenta/40'} ${galat[kk] ? 'ring-2 ring-coral' : ''}`}
                        >
                          <option value="">–</option>
                          {pilihan.map((s) => <option key={s} value={s}>{s}</option>)}
                          {nilai && !pilihan.includes(nilai as StatusPemberian) && <option value={nilai}>{nilai}</option>}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
