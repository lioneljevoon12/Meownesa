import type { Metadata } from 'next';
import { Inbox, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { daftarLaporan, filterDariUrl } from '@/features/laporan-adopter/api';
import { KotakLaporan } from '@/features/laporan-adopter/components/kotak-laporan';
import { TabStatusLaporan } from '@/features/laporan-adopter/components/tab-status-laporan';
import { hrefLaporan } from '@/features/laporan-adopter/url';
import { TabPemantauan } from '@/features/pasca-adopsi/components/tab-pemantauan';

export const metadata: Metadata = { title: 'Laporan Adopter' };

export default async function HalamanLaporanAdopter({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);

  let hasil;
  try {
    hasil = await daftarLaporan(filter);
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Laporan adopter belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { daftar, meta } = hasil;
  const menunggu = meta.jumlah_per_status.MENUNGGU;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <TabPemantauan aktif="laporan" menunggu={menunggu} />

      <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Laporan Kondisi dari Adopter</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Adopter yang sudah punya akun bisa mengirim kabar sendiri. Laporan baru masuk riwayat pemantauan resmi setelah admin mencatatnya; laporan yang tidak sesuai ditolak dengan alasan yang dibaca adopter.
        </p>
      </section>

      <TabStatusLaporan filter={filter} meta={meta} />

      {daftar.length === 0 ? (
        <StatePanel
          icon={Inbox}
          judul={filter.status === 'MENUNGGU' ? 'Tidak ada laporan yang menunggu' : 'Belum ada laporan di tab ini'}
          aksi={filter.status === 'MENUNGGU' ? undefined : <Link href="/admin/laporan-adopter" className="text-xs font-bold text-magenta hover:underline">Lihat yang menunggu</Link>}
        >
          {filter.status === 'MENUNGGU' ? 'Semua laporan adopter sudah ditinjau.' : 'Laporan muncul di sini setelah ditinjau atau dikirim adopter.'}
        </StatePanel>
      ) : (
        <KotakLaporan daftar={daftar} />
      )}

      {meta.halaman_akhir > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
          {meta.halaman > 1 ? <Link href={hrefLaporan(filter, { page: meta.halaman - 1 })} className="rounded-xl border border-line bg-white px-3.5 py-2 font-bold text-ink shadow-sm hover:bg-cream">← Sebelumnya</Link> : <span />}
          <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} laporan</span>
          {meta.halaman < meta.halaman_akhir ? <Link href={hrefLaporan(filter, { page: meta.halaman + 1 })} className="rounded-xl border border-line bg-white px-3.5 py-2 font-bold text-ink shadow-sm hover:bg-cream">Berikutnya →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
