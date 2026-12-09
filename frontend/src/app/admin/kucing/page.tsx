import type { Metadata } from 'next';
import { Cat, LayoutGrid, Plus, SearchX, ServerCrash, Table } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { statistikDashboard } from '@/features/dashboard/api';
import { daftarKampus } from '@/features/kucing/api';
import { daftarKucingAdmin, filterDariUrl } from '@/features/kucing-admin/api';
import { hrefKucing } from '@/features/kucing-admin/url';
import { DaftarKucingAdmin } from '@/features/kucing-admin/components/daftar-kucing-admin';
import { FilterKucingAdminBar } from '@/features/kucing-admin/components/filter-kucing-admin';
import { PaginasiKucing } from '@/features/kucing-admin/components/paginasi-kucing';

export const metadata: Metadata = { title: 'Data Populasi Kucing' };

export default async function HalamanKucingAdmin({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const filter = filterDariUrl(await searchParams);

  let data;
  try {
    data = await Promise.all([daftarKucingAdmin(filter), daftarKampus(), statistikDashboard().then((s) => s.metrik).catch(() => null)]);
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Data kucing belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const [{ kucing, meta }, kampus, metrik] = data;
  const adaFilter = !!(filter.q || filter.id_kampus || filter.status || filter.jenis_kelamin || filter.status_steril);
  const kartu = filter.tampilan === 'kartu';

  const ringkasan = [
    { label: 'Kucing di kampus', nilai: metrik ? String(metrik.total_kucing.nilai) : '—' },
    { label: 'Siap diadopsi', nilai: metrik ? String(metrik.siap_adopsi.nilai) : '—' },
    { label: 'Sudah steril', nilai: metrik ? `${metrik.persentase_sterilisasi.nilai}%` : '—' },
    { label: 'Kampus', nilai: String(kampus.length) },
  ];

  const tab = (aktif: boolean) => `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${aktif ? 'bg-magenta text-white shadow-sm' : 'text-ink-muted hover:text-magenta'}`;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-6 shadow-card md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Database Populasi Kucing</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">Data resmi kucing binaan Jaga Satwa UNESA: lokasi, status steril, foto, dan status adopsinya.</p>
        </div>
        <Link href="/admin/kucing/baru" className="inline-flex items-center justify-center gap-2 rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
          <Plus className="h-4 w-4" aria-hidden /> Tambah Kucing Baru
        </Link>
      </section>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <dt className="text-[11px] font-semibold text-ink-muted">{r.label}</dt>
            <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">{r.nilai}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3 md:flex-row md:items-start">
        <div className="min-w-0 flex-1"><FilterKucingAdminBar filter={filter} kampus={kampus} /></div>
        <nav aria-label="Tampilan" className="flex gap-1 self-end rounded-xl border border-line bg-cream p-1 md:self-auto">
          <Link href={hrefKucing(filter, { tampilan: undefined })} aria-current={!kartu ? 'page' : undefined} className={tab(!kartu)}><Table className="h-3.5 w-3.5" aria-hidden /> Tabel</Link>
          <Link href={hrefKucing(filter, { tampilan: 'kartu' })} aria-current={kartu ? 'page' : undefined} className={tab(kartu)}><LayoutGrid className="h-3.5 w-3.5" aria-hidden /> Kartu</Link>
        </nav>
      </div>

      {kucing.length === 0 ? (
        <StatePanel
          icon={adaFilter ? SearchX : Cat}
          judul={adaFilter ? 'Kucing tidak ditemukan' : 'Belum ada data kucing'}
          aksi={<Link href={adaFilter ? '/admin/kucing' : '/admin/kucing/baru'} className="text-xs font-bold text-magenta hover:underline">{adaFilter ? 'Hapus filter' : 'Tambah kucing pertama'}</Link>}
        >
          {adaFilter ? 'Coba ubah kata kunci atau filter.' : 'Tambahkan kucing agar tampil di katalog dan dapat diadopsi.'}
        </StatePanel>
      ) : (
        <DaftarKucingAdmin key={`${hrefKucing(filter)}`} kucing={kucing} kartu={kartu} />
      )}

      <PaginasiKucing filter={filter} meta={meta} />
    </div>
  );
}
