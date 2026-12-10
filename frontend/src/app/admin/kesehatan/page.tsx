import type { Metadata } from 'next';
import { ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { filterDariUrl, jatuhTempo, namaKucing, pilihanKucing, riwayatKucing } from '@/features/kesehatan/api';
import { PapanKesehatan } from '@/features/kesehatan/components/papan-kesehatan';
import { RiwayatKucing } from '@/features/kesehatan/components/riwayat-kucing';
import { JENDELA_HARI } from '@/features/kesehatan/types';

export const metadata: Metadata = { title: 'Rekam Medis dan Klinik' };

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

export default async function HalamanKesehatan({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const { dalam, kucing: idKucing } = filterDariUrl(await searchParams);

  let data;
  try {
    const [tempo, pilihan, kucingDipilih] = await Promise.all([
      jatuhTempo(dalam),
      pilihanKucing(),
      idKucing ? namaKucing(idKucing) : Promise.resolve(null),
    ]);
    const riwayat = kucingDipilih ? await riwayatKucing(kucingDipilih.id_kucing) : null;
    data = { tempo, pilihan, kucingDipilih, riwayat };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Data kesehatan belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { tempo, pilihan, kucingDipilih, riwayat } = data;
  const kartu = [
    { label: 'Sudah terlambat', nilai: tempo.meta.jumlah_terlambat, kelas: 'text-coral' },
    { label: `Jatuh tempo dalam ${dalam} hari`, nilai: tempo.meta.jumlah_segera, kelas: 'text-ink' },
    { label: 'Total pengingat', nilai: tempo.meta.total, kelas: 'text-ink' },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Rekam Medis, Steril dan Vaksinasi</h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Catat sterilisasi, vaksin, vitamin, obat cacing dan kutu, serta penanganan luka. Tindakan berulang yang diberi jatuh tempo muncul di daftar pengingat, paling terlambat di atas.
        </p>
      </section>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-2xl border border-line bg-white p-5 shadow-card">
            <dt className="text-[11px] font-semibold text-ink-muted">{k.label}</dt>
            <dd className={`mt-1 font-display text-2xl font-extrabold tabular-nums ${k.kelas}`}>{k.nilai}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label="Jendela waktu pengingat" className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-bold text-ink-muted">Tampilkan yang jatuh tempo dalam</span>
        {JENDELA_HARI.map((h) => (
          <Link key={h} href={`/admin/kesehatan?dalam=${h}${idKucing ? `&kucing=${idKucing}` : ''}`} aria-current={dalam === h ? 'page' : undefined} className={pil(dalam === h)}>{h} hari</Link>
        ))}
      </nav>

      <PapanKesehatan daftar={tempo.daftar} kucing={pilihan} />

      {kucingDipilih && riwayat && (
        <section className="overflow-hidden rounded-3xl border border-line bg-white shadow-card" aria-labelledby="judul-riwayat">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
            <h3 id="judul-riwayat" className="font-display text-base font-extrabold text-ink">
              Riwayat {kucingDipilih.nama_kucing} <span className="font-mono text-xs font-normal text-ink-muted">{kucingDipilih.kode_kucing}</span>
            </h3>
            <span className="flex items-center gap-3 text-xs font-bold">
              <Link href={`/admin/kucing/${kucingDipilih.id_kucing}`} className="text-magenta hover:underline">Profil kucing</Link>
              <Link href={`/admin/kesehatan?dalam=${dalam}`} className="text-ink-muted hover:text-ink">Tutup</Link>
            </span>
          </div>
          <RiwayatKucing riwayat={riwayat} />
        </section>
      )}
      {idKucing && !kucingDipilih && <StatePanel icon={ServerCrash} judul="Kucing tidak ditemukan">Periksa kembali tautan yang dibuka.</StatePanel>}
    </div>
  );
}
