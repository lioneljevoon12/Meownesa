import type { Metadata } from 'next';
import { ClipboardX, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { daftarPengajuan, filterDariUrl } from '@/features/adopsi-admin/api';
import { DaftarAdopsi } from '@/features/adopsi-admin/components/daftar-adopsi';
import { FilterAdopsiBar } from '@/features/adopsi-admin/components/filter-adopsi';
import { PaginasiAdopsi } from '@/features/adopsi-admin/components/paginasi-adopsi';

export const metadata: Metadata = { title: 'Screening Adopsi' };

export default async function HalamanAdopsiAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);

  let hasil;
  try {
    hasil = await daftarPengajuan(filter);
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Antrean adopsi belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { pengajuan, meta } = hasil;
  const adaFilter = !!(filter.status || filter.q || filter.id_kucing);
  const j = meta.jumlah_per_status;

  const ringkasan = [
    { label: 'Menunggu pemeriksaan', nilai: j.MENUNGGU + j.SCREENING },
    { label: 'Disetujui, menunggu serah terima', nilai: j.DISETUJUI },
    { label: 'Serah terima selesai', nilai: j.SELESAI },
    { label: 'Ditolak atau dibatalkan', nilai: j.DITOLAK + j.DIBATALKAN },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Antrean Screening dan Verifikasi Adopter</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Periksa kelayakan hunian, izin keluarga, kestabilan ekonomi, komitmen pakan, dan kesediaan pemeriksaan dokter hewan sebelum serah terima.
        </p>
      </section>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <dt className="text-[11px] font-semibold text-ink-muted">{r.label}</dt>
            <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">{r.nilai}</dd>
          </div>
        ))}
      </dl>

      <FilterAdopsiBar filter={filter} meta={meta} />

      {pengajuan.length === 0 ? (
        <StatePanel
          icon={ClipboardX}
          judul={adaFilter ? 'Tidak ada pengajuan yang cocok' : 'Belum ada pengajuan adopsi'}
          aksi={adaFilter ? <Link href="/admin/adopsi" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
        >
          {adaFilter ? 'Coba ubah kata kunci atau status.' : 'Pengajuan muncul di sini setelah calon adopter mengisi formulir adopsi.'}
        </StatePanel>
      ) : (
        <DaftarAdopsi pengajuan={pengajuan} />
      )}

      <PaginasiAdopsi filter={filter} meta={meta} />
    </div>
  );
}
