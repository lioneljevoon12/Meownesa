import type { Metadata } from 'next';
import { ClipboardCheck, PlusCircle, ServerCrash } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { persebaran } from '@/features/peta/api';
import { antreanTerbaru, statistikDashboard } from '@/features/dashboard/api';
import { AntreanAdopsiKartu } from '@/features/dashboard/components/antrean-adopsi';
import { KartuMetrik } from '@/features/dashboard/components/kartu-metrik';
import { PeringatanOperasional } from '@/features/dashboard/components/peringatan-operasional';
import { RingkasanFeeding } from '@/features/dashboard/components/ringkasan-feeding';
import { RingkasanPopulasi } from '@/features/dashboard/components/ringkasan-populasi';
import { TombolSegarkan } from '@/features/dashboard/components/tombol-segarkan';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function BerandaAdmin() {
  const profil = await wajibPeran(['admin']);

  let data;
  try {
    data = await Promise.all([
      statistikDashboard(),
      antreanTerbaru(5),
      // Persebaran per kampus memakai data peta publik; kegagalannya tidak boleh menjatuhkan dashboard.
      persebaran().then((p) => p.kampus).catch(() => null),
    ]);
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Dashboard belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const [stat, antrean, kampus] = data;
  const m = stat.metrik;
  const perluReview = m.antrean_review.nilai;
  const terlambat = m.pengingat_terlambat.nilai;
  const nama = profil.nama.split(' ')[0];

  const kabar: React.ReactNode[] = [];
  if (perluReview > 0) kabar.push(<><strong>{perluReview} pengajuan adopsi</strong> menunggu proses screening</>);
  if (m.antrean_review.menunggu_serah_terima > 0) kabar.push(<><strong>{m.antrean_review.menunggu_serah_terima} adopsi</strong> menunggu serah terima</>);
  if (terlambat > 0) kabar.push(<><strong>{terlambat} adopter</strong> terlambat memberi kabar</>);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
      <section className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-line bg-gradient-to-r from-white via-white to-magenta-50 p-6 shadow-card sm:p-8 md:flex-row md:items-center">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
            <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
            <span>Sistem Operasional MeowNesa Aktif</span>
          </div>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Selamat Datang, {nama}! 👋</h2>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
            {kabar.length > 0
              ? kabar.map((k, i) => (
                  <span key={i}>
                    {i === 0 ? 'Saat ini ada ' : i === kabar.length - 1 ? ' dan ' : ', '}
                    {k}
                  </span>
                ))
              : 'Data populasi, feeding harian, dan antrean adopsi tersinkronisasi. Tidak ada antrean yang menunggu.'}
            {kabar.length > 0 && '.'}
          </p>
        </div>

        <div className="relative z-10 flex flex-shrink-0 flex-wrap items-center gap-2.5">
          <Link href="/admin/feeding" className="flex items-center gap-1.5 rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark">
            <PlusCircle className="h-4 w-4" aria-hidden /> Catat Feeding Hari Ini
          </Link>
          <Link href="/admin/adopsi" className="flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink shadow-sm transition hover:bg-cream">
            <ClipboardCheck className="h-4 w-4 text-magenta" aria-hidden /> Screening Adopsi ({perluReview})
          </Link>
        </div>

        <Image src="/images/icon-head.png" alt="" width={192} height={192} className="pointer-events-none absolute -bottom-6 -right-6 h-48 w-48 rotate-12 select-none object-contain opacity-10 brightness-0" />
      </section>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold text-ink">Perlu Ditindaklanjuti</h2>
        <TombolSegarkan diperbaruiPada={stat.diperbarui_pada} />
      </div>
      <div className="-mt-4"><PeringatanOperasional peringatan={stat.peringatan} /></div>

      <KartuMetrik metrik={m} />

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RingkasanFeeding feeding={m.feeding_hari_ini} tanggal={stat.tanggal} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-5">
          <AntreanAdopsiKartu antrean={antrean} total={perluReview + m.antrean_review.menunggu_serah_terima} />
          <RingkasanPopulasi kampus={kampus} perStatus={m.total_kucing.per_status} />
        </div>
      </div>
    </div>
  );
}
