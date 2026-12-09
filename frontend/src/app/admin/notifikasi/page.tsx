import type { Metadata } from 'next';
import { BellOff, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { daftarNotifikasi, filterDariUrl } from '@/features/notifikasi/api';
import { AksiMassal } from '@/features/notifikasi/components/aksi-massal';
import { DaftarNotifikasi } from '@/features/notifikasi/components/daftar-notifikasi';
import { FilterNotifikasiBar, Paginasi } from '@/features/notifikasi/components/filter-notifikasi';

export const metadata: Metadata = { title: 'Notifikasi' };

export default async function HalamanNotifikasi({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);

  let hasil;
  try {
    hasil = await daftarNotifikasi(filter);
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Notifikasi belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { notifikasi, meta } = hasil;
  const adaFilter = !!(filter.kanal || filter.status || filter.jenis);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <section className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
        <div>
          <h2 className="font-display text-lg font-extrabold text-ink">Pesan ke Pemohon dan Adopter</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Email dikirim sistem. WhatsApp dikirim manual lewat tautan, lalu hasilnya dicatat di sini.</p>
        </div>
        <AksiMassal />
      </section>

      <FilterNotifikasiBar filter={filter} meta={meta} />

      {notifikasi.length === 0 ? (
        <StatePanel
          icon={BellOff}
          judul={adaFilter ? 'Tidak ada notifikasi yang cocok' : 'Belum ada notifikasi'}
          aksi={adaFilter ? <Link href="/admin/notifikasi" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
        >
          {adaFilter ? 'Coba ubah atau hapus filter di atas.' : 'Pesan muncul di sini setelah ada pengajuan adopsi atau pengingat.'}
        </StatePanel>
      ) : (
        <DaftarNotifikasi notifikasi={notifikasi} />
      )}

      <Paginasi filter={filter} meta={meta} />
    </div>
  );
}
