import type { Metadata } from 'next';
import { ServerCrash, UserX } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { daftarAkun, filterDariUrl, matriksHakAkses } from '@/features/pengurus/api';
import { FilterAkunBar } from '@/features/pengurus/components/filter-akun';
import { MatriksAkses } from '@/features/pengurus/components/matriks-akses';
import { PanelAkun } from '@/features/pengurus/components/panel-akun';
import { hrefPengurus } from '@/features/pengurus/helpers';

export const metadata: Metadata = { title: 'Akun Pengurus dan Hak Akses' };

export default async function HalamanPengurus({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['superadmin']);
  const filter = filterDariUrl(await searchParams);

  let data;
  try {
    const [hasil, hak] = await Promise.all([daftarAkun(filter), matriksHakAkses()]);
    data = { hasil, hak };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Daftar akun belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { daftar, meta } = data.hasil;
  const adaFilter = !!(filter.role || filter.status || filter.q);
  const kartu = [
    { label: 'Super Admin', nilai: meta.jumlah_per_role.superadmin, kelas: 'text-ink' },
    { label: 'Admin Jaga Satwa', nilai: meta.jumlah_per_role.admin, kelas: 'text-magenta' },
    { label: 'Adopter', nilai: meta.jumlah_per_role.adopter, kelas: 'text-ink' },
    { label: 'Menunggu aktivasi', nilai: meta.jumlah_per_status.menunggu_aktivasi, kelas: 'text-amber-600' },
  ];

  const kelas = 'rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-cream';
  const bawah =
    meta.halaman_akhir > 1 ? (
      <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
        {meta.halaman > 1 ? <Link href={hrefPengurus(filter, { page: meta.halaman - 1 })} className={kelas}>← Sebelumnya</Link> : <span />}
        <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} akun</span>
        {meta.halaman < meta.halaman_akhir ? <Link href={hrefPengurus(filter, { page: meta.halaman + 1 })} className={kelas}>Berikutnya →</Link> : <span />}
      </nav>
    ) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Akun Pengurus dan Hak Akses</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Undang admin Jaga Satwa, tangguhkan akun, atur ulang kredensial, dan lihat hak akses tiap peran. Super Admin mengurus sisi teknis, bukan keputusan screening atau adopsi.
        </p>
      </div>

      <PanelAkun
        daftar={daftar}
        tengah={
          <>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {kartu.map((k) => (
                <div key={k.label} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                  <dt className="text-[11px] font-bold text-ink-muted">{k.label}</dt>
                  <dd className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${k.kelas}`}>{k.nilai}</dd>
                </div>
              ))}
            </dl>
            <FilterAkunBar filter={filter} meta={meta} />
          </>
        }
        kosong={
          <StatePanel
            icon={UserX}
            judul={adaFilter ? 'Tidak ada akun yang sesuai' : 'Belum ada akun'}
            aksi={adaFilter ? <Link href="/admin/pengurus" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
          >
            {adaFilter ? 'Coba sesuaikan kata kunci, peran, atau status.' : 'Undang admin pertama lewat tombol Undang Admin.'}
          </StatePanel>
        }
        bawah={bawah}
      />

      <MatriksAkses data={data.hak} />
    </div>
  );
}
