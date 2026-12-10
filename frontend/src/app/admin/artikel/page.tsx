import type { Metadata } from 'next';
import { FileX, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { daftarArtikelAdmin, filterDariUrl, jumlahUnggulan } from '@/features/artikel-admin/api';
import { FilterArtikelBar } from '@/features/artikel-admin/components/filter-artikel';
import { PanelArtikel } from '@/features/artikel-admin/components/panel-artikel';
import { hrefArtikelAdmin } from '@/features/artikel-admin/url';

export const metadata: Metadata = { title: 'CMS Artikel dan Edukasi' };

export default async function HalamanArtikelAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);

  let data;
  try {
    const [hasil, unggulan] = await Promise.all([daftarArtikelAdmin(filter), jumlahUnggulan()]);
    data = { hasil, unggulan };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Daftar artikel belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { daftar, meta } = data.hasil;
  const j = meta.jumlah_per_status;
  const adaFilter = !!(filter.status || filter.kategori || filter.q);
  const kartu = [
    { label: 'Total artikel', nilai: j.DRAFT + j.PUBLISHED + j.ARCHIVED, kelas: 'text-ink' },
    { label: 'Published (tayang)', nilai: j.PUBLISHED, kelas: 'text-emerald-600' },
    { label: 'Draft (tersimpan)', nilai: j.DRAFT, kelas: 'text-coral' },
    { label: 'Headline beranda', nilai: data.unggulan, kelas: 'text-amber-600' },
  ];

  const tengah = (
    <>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-2xl border border-line bg-white p-4 shadow-card">
            <dt className="text-[11px] font-bold text-ink-muted">{k.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${k.kelas}`}>{k.nilai}</dd>
          </div>
        ))}
      </dl>
      <FilterArtikelBar filter={filter} meta={meta} />
    </>
  );

  const kosong = (
    <StatePanel
      icon={FileX}
      judul={adaFilter ? 'Tidak ada artikel yang sesuai' : 'Belum ada artikel'}
      aksi={adaFilter ? <Link href="/admin/artikel" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
    >
      {adaFilter ? 'Coba sesuaikan kata kunci, status, atau kategori.' : 'Tulis artikel pertama lewat tombol Tulis Artikel Baru.'}
    </StatePanel>
  );

  const kelas = 'rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-cream';
  const bawah =
    meta.halaman_akhir > 1 ? (
      <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
        {meta.halaman > 1 ? <Link href={hrefArtikelAdmin(filter, { page: meta.halaman - 1 })} className={kelas}>← Sebelumnya</Link> : <span />}
        <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} artikel</span>
        {meta.halaman < meta.halaman_akhir ? <Link href={hrefArtikelAdmin(filter, { page: meta.halaman + 1 })} className={kelas}>Berikutnya →</Link> : <span />}
      </nav>
    ) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <PanelArtikel daftar={daftar} tengah={tengah} kosong={kosong} bawah={bawah} />
    </div>
  );
}
