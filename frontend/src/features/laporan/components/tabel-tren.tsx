import { angka } from '@/lib/format';
import { namaBulan, persen } from '../helpers';
import type { TitikTren } from '../types';

const th = 'px-3 py-2 text-right';

/** Semua metrik per bulan, terbaru di atas. Ikut tercetak sebagai lampiran data grafik. */
export function TabelTren({ data, terpilih }: { data: TitikTren[]; terpilih: string }) {
  return (
    <div role="region" tabIndex={0} aria-label="Tabel tren bulanan (dapat digulir)" className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[44rem] border-collapse text-xs">
        <thead>
          <tr className="border-b border-line bg-cream/70 text-[11px] font-bold text-ink-muted print:bg-white">
            <th scope="col" className="px-3 py-2 text-left">Bulan</th>
            <th scope="col" className={th}>Kucing baru</th>
            <th scope="col" className={th}>Almarhum/hilang</th>
            <th scope="col" className={th}>Sterilisasi</th>
            <th scope="col" className={th}>Pengajuan</th>
            <th scope="col" className={th}>Adopsi selesai</th>
            <th scope="col" className={th}>Feeding tuntas</th>
            <th scope="col" className={th}>Feeding belum</th>
            <th scope="col" className={th}>% tuntas</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line tabular-nums">
          {[...data].reverse().map((d) => (
            <tr key={d.bulan} className={d.bulan === terpilih ? 'bg-magenta-50 font-semibold print:bg-white' : ''}>
              <th scope="row" className="px-3 py-2 text-left font-semibold text-ink">{namaBulan(d.bulan)}</th>
              <td className={th}>{angka(d.kucing_baru)}</td>
              <td className={th}>{angka(d.kucing_tiada_hilang)}</td>
              <td className={th}>{angka(d.tindakan_sterilisasi)}</td>
              <td className={th}>{angka(d.pengajuan_masuk)}</td>
              <td className={th}>{angka(d.adopsi_selesai)}</td>
              <td className={th}>{angka(d.feeding_tuntas)}</td>
              <td className={th}>{angka(d.feeding_belum)}</td>
              <td className={`${th} font-bold text-ink`}>{persen(d.persen_tuntas)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
