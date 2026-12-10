import type { Metadata } from 'next';
import { HeartOff, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { wajibPeran } from '@/lib/sesi';
import { daftarPemantauan, filterDariUrl, jumlahLaporanMenunggu, pilihanAdopsi, riwayatAdopsi } from '@/features/pasca-adopsi/api';
import { FilterPemantauanBar } from '@/features/pasca-adopsi/components/filter-pemantauan';
import { PaginasiPemantauan } from '@/features/pasca-adopsi/components/paginasi-pemantauan';
import { PanelPemantauan } from '@/features/pasca-adopsi/components/panel-pemantauan';
import { RiwayatKondisi } from '@/features/pasca-adopsi/components/riwayat-kondisi';
import { TabPemantauan } from '@/features/pasca-adopsi/components/tab-pemantauan';
import { hrefPemantauan } from '@/features/pasca-adopsi/url';

export const metadata: Metadata = { title: 'Monitoring Pasca-Adopsi' };

export default async function HalamanPascaAdopsi({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const { filter, riwayat: idRiwayat } = filterDariUrl(await searchParams);

  let data;
  try {
    const [hasil, pilihan, menunggu, riwayat] = await Promise.all([
      daftarPemantauan(filter),
      pilihanAdopsi(),
      jumlahLaporanMenunggu(),
      idRiwayat ? riwayatAdopsi(idRiwayat) : Promise.resolve(null),
    ]);
    data = { hasil, pilihan, menunggu, riwayat };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Data pemantauan belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { hasil, pilihan, menunggu, riwayat } = data;
  const { daftar, meta } = hasil;
  const j = meta.jumlah_per_status;
  const adaFilter = !!(filter.status || filter.kondisi || filter.q || filter.sort);
  if (idRiwayat && !riwayat) notFound();

  const ringkasan = [
    { label: 'Pemantauan aktif', nilai: j.aktif, kelas: 'text-emerald-600' },
    { label: 'Kabar terlambat', nilai: j.terlambat, kelas: j.terlambat > 0 ? 'text-coral' : 'text-ink' },
    { label: 'Masa pemantauan selesai', nilai: j.selesai, kelas: 'text-ink' },
    { label: 'Berakhir (meninggal)', nilai: j.berakhir, kelas: 'text-ink' },
  ];

  const tengah = (
    <>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <div key={r.label} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <dt className="text-[11px] font-semibold text-ink-muted">{r.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${r.kelas}`}>{r.nilai}</dd>
          </div>
        ))}
      </dl>
      <FilterPemantauanBar filter={filter} meta={meta} />
    </>
  );

  const kosong = (
    <StatePanel
      icon={HeartOff}
      judul={adaFilter ? 'Tidak ada adopsi yang cocok' : 'Belum ada adopsi yang dipantau'}
      aksi={adaFilter ? <Link href="/admin/pasca-adopsi" className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
    >
      {adaFilter ? 'Coba ubah kata kunci, status, atau kondisi.' : 'Adopsi muncul di sini setelah serah terima diselesaikan.'}
    </StatePanel>
  );

  const bawah = (
    <>
      <PaginasiPemantauan filter={filter} meta={meta} />
      {riwayat && (
        <section id="riwayat" className="scroll-mt-24 overflow-hidden rounded-3xl border border-line bg-white shadow-card" aria-labelledby="judul-riwayat">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
            <div>
              <h3 id="judul-riwayat" className="font-display text-base font-extrabold text-ink">
                Riwayat {riwayat.pemantauan.kucing?.nama_kucing ?? 'kucing'} <span className="font-mono text-xs font-normal text-ink-muted">{riwayat.pemantauan.kucing?.kode_kucing}</span>
              </h3>
              <p className="mt-0.5 text-[11px] text-ink-muted">
                Adopter {riwayat.pemantauan.adopter?.nama ?? 'tidak tercatat'} · serah terima {tanggalPanjang(riwayat.pemantauan.tanggal_serah_terima)}
                {riwayat.pemantauan.status_pemantauan === 'terlambat' && <> · <strong className="text-coral">terlambat {riwayat.pemantauan.terlambat_hari} hari</strong></>}
              </p>
            </div>
            <span className="flex items-center gap-3 text-xs font-bold">
              {riwayat.pemantauan.kucing && <Link href={`/admin/kucing/${riwayat.pemantauan.kucing.id_kucing}`} className="text-magenta hover:underline">Profil kucing</Link>}
              <Link href={hrefPemantauan(filter)} className="text-ink-muted hover:text-ink">Tutup</Link>
            </span>
          </div>
          <RiwayatKondisi riwayat={riwayat.riwayat} />
        </section>
      )}
    </>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <TabPemantauan aktif="pemantauan" menunggu={menunggu} />
      <PanelPemantauan daftar={daftar} pilihan={pilihan} filter={filter} riwayatId={idRiwayat} tengah={tengah} kosong={kosong} bawah={bawah} />
    </div>
  );
}
