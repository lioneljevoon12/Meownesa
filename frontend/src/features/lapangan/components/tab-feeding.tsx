'use client';

import { CheckCheck, CircleAlert, MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { kelasInput, Tombol } from '@/components/form-ui';
import { TombolStatus } from '@/features/feeding/components/tombol-status';
import { geserHari, hariIniWib, namaHari, statusBolehUntuk } from '@/features/feeding/tanggal';
import { STATUS_DI_KAMPUS, type StatusPemberian } from '@/features/feeding/types';
import { aturFeeding, kunciFeeding } from '../antrean';
import type { ItemAntrean, KucingLokal, LokasiLokal, PayloadFeeding, SalinanLokal } from '../types';

type Titik = Omit<PayloadFeeding, 'status_pemberian'>;

interface Props {
  salinan: SalinanLokal;
  idUser: number;
}

const RENTANG_MUNDUR = 13;
const RENTANG_MAJU = 7;

/**
 * Papan feeding yang bekerja dari salinan lokal. Satu ketukan = satu item antrean (belum terkirim) yang tampil dengan
 * penanda jelas. Catatan yang SUDAH ada di server dikunci di sini: mengubahnya adalah penyuntingan, bukan penambahan,
 * dan itu sengaja butuh koneksi (halaman Feeding Log biasa) karena backend tidak menggabungkan konflik.
 */
export function TabFeeding({ salinan, idUser }: Props) {
  const hariIni = hariIniWib();
  const [tanggal, setTanggal] = useState(hariIni);
  const [lokasiPilihan, setLokasiPilihan] = useState('');
  const pilihan = statusBolehUntuk(tanggal, hariIni);
  const bisaTuntas = pilihan.includes('Tuntas');

  const server = useMemo(() => {
    const m = new Map<string, StatusPemberian>();
    for (const f of salinan.feeding) {
      if (f.tanggal === tanggal && f.lokasi) m.set(kunciFeeding({ tanggal: f.tanggal, id_lokasi: f.lokasi.id_lokasi, id_kucing: f.kucing?.id_kucing ?? null }), f.status_pemberian);
    }
    return m;
  }, [salinan.feeding, tanggal]);

  const antrean = useMemo(() => {
    const m = new Map<string, ItemAntrean & { jenis: 'feeding' }>();
    for (const i of salinan.antrean) if (i.jenis === 'feeding' && i.id_user === idUser) m.set(kunciFeeding(i.payload), i);
    return m;
  }, [salinan.antrean, idUser]);

  const kelompok = useMemo(() => {
    const lokasi = salinan.lokasi.filter((l) => !lokasiPilihan || String(l.id_lokasi) === lokasiPilihan).sort((a, b) => a.id_kampus - b.id_kampus || a.nama_lokasi.localeCompare(b.nama_lokasi));
    const perKampus = new Map<number, { nama: string; lokasi: { lokasi: LokasiLokal; titik: { target: Titik; kucing: KucingLokal | null }[] }[] }>();
    for (const l of lokasi) {
      const kucing = salinan.kucing.filter((k) => k.lokasi?.id_lokasi === l.id_lokasi && STATUS_DI_KAMPUS.includes(k.status_kucing)).sort((a, b) => a.nama_kucing.localeCompare(b.nama_kucing));
      const titik = kucing.length
        ? kucing.map((k) => ({ kucing: k, target: { tanggal, id_lokasi: l.id_lokasi, id_kucing: k.id_kucing } }))
        : [{ kucing: null, target: { tanggal, id_lokasi: l.id_lokasi, id_kucing: null } }];
      const g = perKampus.get(l.id_kampus) ?? { nama: l.kampus?.nama_kampus ?? 'Kampus', lokasi: [] };
      g.lokasi.push({ lokasi: l, titik });
      perKampus.set(l.id_kampus, g);
    }
    return [...perKampus.values()];
  }, [salinan.lokasi, salinan.kucing, lokasiPilihan, tanggal]);

  const nilaiTitik = (t: Titik): StatusPemberian | null => antrean.get(kunciFeeding(t))?.payload.status_pemberian ?? server.get(kunciFeeding(t)) ?? null;
  const semua = kelompok.flatMap((g) => g.lokasi.flatMap((l) => l.titik));
  const tuntas = semua.filter((t) => nilaiTitik(t.target) === 'Tuntas').length;

  const tuntaskan = (titik: Titik[]) => {
    const belum = titik.filter((t) => nilaiTitik(t) === null);
    if (belum.length) void aturFeeding(idUser, belum, 'Tuntas');
  };

  if (!salinan.lokasi.length) return <p className="rounded-2xl border border-line bg-white p-6 text-center text-xs text-ink-muted">Belum ada lokasi di salinan lokal.</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink">
          Tanggal
          <input type="date" value={tanggal} min={geserHari(hariIni, -RENTANG_MUNDUR)} max={geserHari(hariIni, RENTANG_MAJU)} onChange={(e) => e.target.value && setTanggal(e.target.value)} className={`${kelasInput} px-3`} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink">
          Lokasi
          <select value={lokasiPilihan} onChange={(e) => setLokasiPilihan(e.target.value)} className={`${kelasInput} px-3`}>
            <option value="">Semua lokasi</option>
            {salinan.lokasi.map((l) => <option key={l.id_lokasi} value={l.id_lokasi}>{l.nama_lokasi}</option>)}
          </select>
        </label>
        {tanggal !== hariIni && <button type="button" onClick={() => setTanggal(hariIni)} className="pb-2.5 text-xs font-bold text-magenta hover:underline">Hari ini</button>}
        <div className="ml-auto text-right">
          <p className="text-xs font-bold text-ink">{tuntas} dari {semua.length} titik tuntas</p>
          <p className="text-[11px] text-ink-muted">{namaHari(tanggal)}</p>
        </div>
      </div>

      {kelompok.map((g) => (
        <section key={g.nama} aria-label={g.nama} className="flex flex-col gap-3">
          <h2 className="font-display text-sm font-extrabold text-ink">{g.nama}</h2>
          {g.lokasi.map(({ lokasi: l, titik }) => {
            const belumTercatat = titik.filter((t) => nilaiTitik(t.target) === null).length;
            return (
              <div key={l.id_lokasi} className="rounded-2xl border border-line bg-white shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-magenta" aria-hidden />
                    <strong className="font-display text-sm text-ink">{l.nama_lokasi}</strong>
                  </div>
                  {bisaTuntas && belumTercatat > 0 && (
                    <Tombol type="button" varian="garis" ikon={CheckCheck} className="!px-3 !py-1.5 !text-[11px]" onClick={() => tuntaskan(titik.map((t) => t.target))}>
                      Tuntaskan {belumTercatat} yang belum
                    </Tombol>
                  )}
                </div>
                <ul className="divide-y divide-line/60">
                  {titik.map((t) => {
                    const k = kunciFeeding(t.target);
                    const item = antrean.get(k);
                    const dikunci = server.has(k) && !item;
                    const nama = t.kucing?.nama_kucing ?? 'Seluruh titik lokasi';
                    return (
                      <li key={k} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="min-w-0">
                          <strong className="block truncate text-sm font-semibold text-ink">{nama}</strong>
                          <span className="font-mono text-[11px] text-ink-muted">{t.kucing ? `${t.kucing.kode_kucing}${t.kucing.jenis_kelamin ? ` · ${t.kucing.jenis_kelamin}` : ''}` : 'Belum ada kucing terdata di titik ini'}</span>
                          {dikunci && <span className="mt-1 block text-[11px] font-semibold text-emerald-700">Sudah tercatat di server. Mengubahnya butuh koneksi (menu Feeding Log).</span>}
                          {item?.status === 'menunggu' && <span className="mt-1 block text-[11px] font-bold text-amber-700">Belum terkirim · tersimpan di perangkat</span>}
                          {item?.status === 'ditolak' && <span role="alert" className="mt-1 flex items-start gap-1 text-[11px] font-semibold text-coral"><CircleAlert className="mt-px h-3 w-3 flex-shrink-0" aria-hidden /> Ditolak server: {item.galat}</span>}
                        </span>
                        <div className="sm:w-80">
                          <TombolStatus label={`Status pemberian makan ${nama}`} nilai={nilaiTitik(t.target)} pilihan={pilihan} nonaktif={dikunci} onPilih={(s) => void aturFeeding(idUser, [t.target], s)} />
                        </div>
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
