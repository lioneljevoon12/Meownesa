import type { Metadata } from 'next';
import { ChevronLeft, ChevronRight, MapPinOff, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { bulanRentang, daftarLokasi, feedingRentang, feedingTanggal, filterDariUrl, kucingDiKampus, rekapFeeding } from '@/features/feeding/api';
import { PilihLokasi, PilihWaktu } from '@/features/feeding/components/kontrol-waktu';
import { MatriksBulanan } from '@/features/feeding/components/matriks-bulanan';
import { PapanHarian } from '@/features/feeding/components/papan-harian';
import { RekapFeeding } from '@/features/feeding/components/rekap-feeding';
import { geserBulan, geserHari, hariDalamBulan, hariIniWib, namaBulan, namaHari } from '@/features/feeding/tanggal';
import { TAMPIL, type Tampil } from '@/features/feeding/types';
import { hrefFeeding } from '@/features/feeding/url';

export const metadata: Metadata = { title: 'Feeding Log' };

const NAMA_TAB: Record<Tampil, string> = { harian: 'Papan Harian', matriks: 'Matriks Bulanan', rekap: 'Rekap' };
const kelasTab = (aktif: boolean) =>
  `rounded-full border px-4 py-2 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;
const kelasPanah = 'flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-white text-ink transition hover:border-magenta hover:text-magenta';

export default async function HalamanFeeding({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);
  const hariIni = hariIniWib();

  let isi: React.ReactNode;
  let kontrol: React.ReactNode;
  let judulPeriode = '';

  try {
    const lokasi = await daftarLokasi();
    if (lokasi.length === 0) {
      isi = <StatePanel icon={MapPinOff} judul="Belum ada lokasi">Tambahkan lokasi dan kucing lebih dulu agar feeding bisa dicatat.</StatePanel>;
      kontrol = null;
    } else if (filter.tampil === 'harian') {
      const tampilLokasi = filter.lokasi ? lokasi.filter((l) => l.id_lokasi === filter.lokasi) : lokasi;
      const [kucing, catatan] = await Promise.all([kucingDiKampus(filter.lokasi), feedingTanggal(filter.tanggal)]);
      judulPeriode = namaHari(filter.tanggal);
      kontrol = (
        <>
          <Link href={hrefFeeding(filter, { tanggal: geserHari(filter.tanggal, -1) })} aria-label="Hari sebelumnya" className={kelasPanah}><ChevronLeft className="h-4 w-4" aria-hidden /></Link>
          <PilihWaktu filter={filter} jenis="date" />
          <Link href={hrefFeeding(filter, { tanggal: geserHari(filter.tanggal, 1) })} aria-label="Hari berikutnya" className={kelasPanah}><ChevronRight className="h-4 w-4" aria-hidden /></Link>
          {filter.tanggal !== hariIni && <Link href={hrefFeeding(filter, { tanggal: hariIni })} className="text-xs font-bold text-magenta hover:underline">Hari ini</Link>}
          <PilihLokasi filter={filter} lokasi={lokasi} />
        </>
      );
      isi = <PapanHarian key={`${filter.tanggal}-${filter.lokasi ?? 0}`} tanggal={filter.tanggal} hariIni={hariIni} lokasi={tampilLokasi} kucing={kucing} awal={catatan} />;
    } else if (filter.tampil === 'matriks') {
      const aktif = lokasi.find((l) => l.id_lokasi === filter.lokasi) ?? lokasi[0];
      const [dari, sampai] = bulanRentang(filter.bulan);
      const [kucing, catatan] = await Promise.all([kucingDiKampus(aktif.id_lokasi), feedingRentang(dari, sampai, aktif.id_lokasi)]);
      judulPeriode = namaBulan(filter.bulan);
      kontrol = (
        <>
          <Link href={hrefFeeding(filter, { bulan: geserBulan(filter.bulan, -1), lokasi: aktif.id_lokasi })} aria-label="Bulan sebelumnya" className={kelasPanah}><ChevronLeft className="h-4 w-4" aria-hidden /></Link>
          <PilihWaktu filter={{ ...filter, lokasi: aktif.id_lokasi }} jenis="month" />
          <Link href={hrefFeeding(filter, { bulan: geserBulan(filter.bulan, 1), lokasi: aktif.id_lokasi })} aria-label="Bulan berikutnya" className={kelasPanah}><ChevronRight className="h-4 w-4" aria-hidden /></Link>
        </>
      );
      isi = (
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cream/70 p-3.5">
            <span className="flex items-center gap-2 text-xs font-bold text-ink">Lokasi aktif <span className="rounded-md bg-magenta px-3 py-0.5 font-mono text-xs font-extrabold text-white">{aktif.nama_lokasi}</span></span>
            <span className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-emerald-600" /> Tuntas</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-coral" /> Belum</span>
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-sun" /> Terjadwal</span>
            </span>
          </div>
          <div className="p-3.5">
            <MatriksBulanan key={`${filter.bulan}-${aktif.id_lokasi}`} hari={hariDalamBulan(filter.bulan)} hariIni={hariIni} idLokasi={aktif.id_lokasi} kucing={kucing} awal={catatan} />
          </div>
          <nav aria-label="Lokasi" className="flex items-center gap-1 overflow-x-auto border-t border-line bg-cream-dark/60 px-3 pt-2">
            {lokasi.map((l) => (
              <Link
                key={l.id_lokasi}
                href={hrefFeeding(filter, { lokasi: l.id_lokasi })}
                aria-current={l.id_lokasi === aktif.id_lokasi ? 'page' : undefined}
                className={`flex-shrink-0 rounded-t-lg px-4 py-2 text-xs font-semibold transition ${l.id_lokasi === aktif.id_lokasi ? 'border-t-[3px] border-magenta bg-white font-extrabold text-magenta shadow-sm' : 'text-ink-light hover:bg-white/80'}`}
              >
                {l.nama_lokasi}
              </Link>
            ))}
          </nav>
        </div>
      );
    } else {
      const rekap = await rekapFeeding(filter);
      const langkah = (n: number) => (filter.periode === 'bulanan' ? `${geserBulan(filter.tanggal.slice(0, 7), n)}-01` : geserHari(filter.tanggal, 7 * n));
      judulPeriode = `${namaHari(rekap.dari)} – ${namaHari(rekap.sampai)}`;
      kontrol = (
        <>
          <Link href={hrefFeeding(filter, { tanggal: langkah(-1) })} aria-label="Periode sebelumnya" className={kelasPanah}><ChevronLeft className="h-4 w-4" aria-hidden /></Link>
          <PilihWaktu filter={filter} jenis="date" />
          <Link href={hrefFeeding(filter, { tanggal: langkah(1) })} aria-label="Periode berikutnya" className={kelasPanah}><ChevronRight className="h-4 w-4" aria-hidden /></Link>
          <Link href={hrefFeeding(filter, { periode: 'mingguan' })} aria-current={filter.periode === 'mingguan' ? 'page' : undefined} className={kelasTab(filter.periode === 'mingguan')}>Mingguan</Link>
          <Link href={hrefFeeding(filter, { periode: 'bulanan' })} aria-current={filter.periode === 'bulanan' ? 'page' : undefined} className={kelasTab(filter.periode === 'bulanan')}>Bulanan</Link>
          <PilihLokasi filter={filter} lokasi={lokasi} />
        </>
      );
      isi = <RekapFeeding r={rekap} />;
    }
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Feeding log belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
      <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Feeding Log Harian</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Catat pemberian makan semua titik kampus dalam satu layar, lihat matriks bulanan seperti spreadsheet presensi, dan pantau rekap per lokasi dan per petugas.
        </p>
        <nav aria-label="Tampilan feeding" className="mt-4 flex flex-wrap gap-2">
          {TAMPIL.map((t) => (
            <Link key={t} href={hrefFeeding(filter, { tampil: t })} aria-current={filter.tampil === t ? 'page' : undefined} className={kelasTab(filter.tampil === t)}>{NAMA_TAB[t]}</Link>
          ))}
        </nav>
      </section>

      {kontrol && (
        <div className="flex flex-wrap items-center gap-2.5">
          {kontrol}
          {judulPeriode && <span className="ml-1 text-xs font-bold text-ink-light">{judulPeriode}</span>}
        </div>
      )}
      {isi}
    </div>
  );
}
