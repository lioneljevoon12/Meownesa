import type { Metadata } from 'next';
import { BarChart3, ServerCrash } from 'lucide-react';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { laporanBulanan, periodeDariUrl, trenLaporan } from '@/features/laporan/api';
import { EksporCsv } from '@/features/laporan/components/ekspor-csv';
import { GrafikTren } from '@/features/laporan/components/grafik-tren';
import { ImporFeeding } from '@/features/laporan/components/impor-feeding';
import { LaporanBulananIsi } from '@/features/laporan/components/laporan-bulanan';
import { PemilihPeriode } from '@/features/laporan/components/pemilih-periode';
import { TabelTren } from '@/features/laporan/components/tabel-tren';
import { bulanIniWib, namaBulan } from '@/features/laporan/helpers';

export const metadata: Metadata = { title: 'Laporan, Ekspor dan Impor' };

export default async function HalamanLaporan({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const { bulan, tren } = periodeDariUrl(await searchParams);

  let data;
  try {
    const [laporan, deret] = await Promise.all([laporanBulanan(bulan), trenLaporan(tren)]);
    data = { laporan, deret };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Laporan belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const dicetak = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date());

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 print:max-w-none print:gap-4">
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-6 shadow-card md:flex-row md:items-center print:hidden">
        <div>
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden />
            Pelaporan untuk Pihak Kampus
          </span>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Laporan, Ekspor, dan Impor</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">Lihat ringkasan bulanan dan tren, cetak untuk dilaporkan, unduh data sebagai CSV, atau bawa riwayat feeding lama dari spreadsheet.</p>
        </div>
      </section>

      <PemilihPeriode bulan={bulan} tren={tren} />

      <article aria-label={`Laporan bulanan ${namaBulan(bulan)}`} className="flex flex-col gap-8 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <LaporanBulananIsi l={data.laporan} berjalan={bulan === bulanIniWib()} dicetak={dicetak} />

        <section aria-labelledby="judul-tren" className="break-inside-avoid">
          <h3 id="judul-tren" className="mb-3 border-b border-line pb-2 font-display text-base font-bold text-ink">Tren {tren} bulan terakhir</h3>
          <GrafikTren data={data.deret} terpilih={bulan} />
          <div className="mt-4">
            <TabelTren data={data.deret} terpilih={bulan} />
          </div>
        </section>

        <p className="border-t border-line pt-3 text-[10px] leading-relaxed text-ink-muted">
          Sumber: data MeowNesa, dihitung langsung saat laporan dibuka. Tanggal mengikuti waktu Indonesia Barat. Jumlah kucing di kampus dan persentase sterilisasi adalah kondisi saat laporan dibuka, bukan akhir bulan.
        </p>
      </article>

      <EksporCsv />
      <ImporFeeding />
    </div>
  );
}
