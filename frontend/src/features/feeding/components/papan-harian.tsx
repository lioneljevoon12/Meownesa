'use client';

import { CheckCheck, CircleAlert, MapPin } from 'lucide-react';
import { useMemo } from 'react';
import { Tombol } from '@/components/form-ui';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import type { TargetFeeding } from '../aksi';
import { statusBolehUntuk } from '../tanggal';
import type { KucingFeeding, LokasiFeeding, PemberianMakan } from '../types';
import { kunci, useFeeding } from '../use-feeding';
import { TombolStatus } from './tombol-status';

interface Props {
  tanggal: string;
  hariIni: string;
  lokasi: LokasiFeeding[];
  kucing: KucingFeeding[];
  awal: PemberianMakan[];
}

interface Titik {
  target: TargetFeeding;
  kucing: KucingFeeding | null;
}

/**
 * Papan harian: seluruh titik di satu layar. Satu ketukan mencatat satu kucing, satu tombol per lokasi (atau satu untuk
 * semua) menandai yang belum tercatat sebagai tuntas lewat satu permintaan batch.
 */
export function PapanHarian({ tanggal, hariIni, lokasi, kucing, awal }: Props) {
  const { peta, sibuk, galat, pesan, atur, tuntaskan } = useFeeding(awal);
  const pilihan = statusBolehUntuk(tanggal, hariIni);
  const bisaTuntas = pilihan.includes('Tuntas');

  const kelompok = useMemo(() => {
    const perKampus = new Map<number, { nama: string; lokasi: { lokasi: LokasiFeeding; titik: Titik[] }[] }>();
    for (const l of lokasi) {
      const kucingnya = kucing.filter((k) => k.id_lokasi === l.id_lokasi);
      const titik: Titik[] = kucingnya.length
        ? kucingnya.map((k) => ({ kucing: k, target: { tanggal, id_lokasi: l.id_lokasi, id_kucing: k.id_kucing } }))
        : [{ kucing: null, target: { tanggal, id_lokasi: l.id_lokasi, id_kucing: null } }];
      const g = perKampus.get(l.id_kampus) ?? { nama: l.kampus?.nama_kampus ?? 'Kampus', lokasi: [] };
      g.lokasi.push({ lokasi: l, titik });
      perKampus.set(l.id_kampus, g);
    }
    return [...perKampus.values()];
  }, [lokasi, kucing, tanggal]);

  const semuaTitik = kelompok.flatMap((g) => g.lokasi.flatMap((l) => l.titik));
  const tuntas = semuaTitik.filter((t) => peta.get(kunci(t.target))?.status === 'Tuntas').length;
  const persen = semuaTitik.length ? Math.round((tuntas / semuaTitik.length) * 100) : 0;
  const adaSibuk = sibuk.size > 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="sticky top-0 z-10 -mx-1 flex flex-col gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-card backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-ink">{tuntas} dari {semuaTitik.length} titik tuntas ({persen}%)</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-dark" role="progressbar" aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100} aria-label="Kemajuan feeding hari ini">
            <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${persen}%` }} />
          </div>
        </div>
        {bisaTuntas && (
          <Tombol type="button" ikon={CheckCheck} disabled={adaSibuk || tuntas === semuaTitik.length} memuat={adaSibuk} onClick={() => tuntaskan(semuaTitik.map((t) => t.target))}>
            Tandai Semua Tuntas
          </Tombol>
        )}
      </div>
      {pesan && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">{pesan}</p>}

      {kelompok.map((g) => (
        <section key={g.nama} aria-label={g.nama} className="flex flex-col gap-3">
          <h3 className="font-display text-sm font-extrabold text-ink">{g.nama}</h3>
          {g.lokasi.map(({ lokasi: l, titik }) => {
            const selesai = titik.filter((t) => peta.get(kunci(t.target))?.status === 'Tuntas').length;
            return (
              <div key={l.id_lokasi} className="rounded-2xl border border-line bg-white shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-magenta" aria-hidden />
                    <strong className="font-display text-sm text-ink">{l.nama_lokasi}</strong>
                    <span className="rounded-md bg-cream px-2 py-0.5 font-mono text-[11px] font-bold text-ink-light">{selesai}/{titik.length}</span>
                  </div>
                  {bisaTuntas && selesai < titik.length && (
                    <button
                      type="button"
                      disabled={adaSibuk}
                      onClick={() => tuntaskan(titik.map((t) => t.target))}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                    >
                      Tuntaskan lokasi ini
                    </button>
                  )}
                </div>
                <ul className="divide-y divide-line/60">
                  {titik.map((t) => {
                    const k = kunci(t.target);
                    const nama = t.kucing?.nama_kucing ?? 'Seluruh titik lokasi';
                    return (
                      <li key={k} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          {t.kucing ? <CatPhoto src={t.kucing.foto_utama} alt="" className="h-11 w-11 flex-shrink-0 rounded-xl border border-line" /> : <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-line bg-cream"><MapPin className="h-4 w-4 text-ink-muted" aria-hidden /></span>}
                          <span className="min-w-0">
                            <strong className="block truncate text-sm font-semibold text-ink">{nama}</strong>
                            <span className="font-mono text-[11px] text-ink-muted">{t.kucing ? `${t.kucing.kode_kucing}${t.kucing.jenis_kelamin ? ` · ${t.kucing.jenis_kelamin}` : ''}` : 'Belum ada kucing terdata di titik ini'}</span>
                          </span>
                        </div>
                        <div className="sm:w-80">
                          <TombolStatus label={`Status pemberian makan ${nama}`} nilai={peta.get(k)?.status ?? null} pilihan={pilihan} nonaktif={sibuk.has(k)} onPilih={(s) => atur(t.target, s)} />
                        </div>
                        {galat[k] && <p role="alert" className="flex items-start gap-1 text-[11px] font-semibold text-coral sm:basis-full"><CircleAlert className="mt-px h-3 w-3 flex-shrink-0" aria-hidden /> {galat[k]}</p>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
