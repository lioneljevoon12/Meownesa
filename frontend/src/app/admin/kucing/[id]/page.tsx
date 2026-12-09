import type { Metadata } from 'next';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { KotakSukses } from '@/components/form-ui';
import { wajibPeran } from '@/lib/sesi';
import { daftarKampus, daftarLokasi } from '@/features/kucing/api';
import { detailKucingAdmin, riwayatStatus } from '@/features/kucing-admin/api';
import { FormKucing } from '@/features/kucing-admin/components/form-kucing';
import { GaleriAdmin } from '@/features/kucing-admin/components/galeri-admin';
import { HapusKucing } from '@/features/kucing-admin/components/hapus-kucing';
import { LencanaStatus } from '@/features/kucing-admin/components/lencana-status';
import { PanelStatus } from '@/features/kucing-admin/components/panel-status';
import { RiwayatStatusKucing } from '@/features/kucing-admin/components/riwayat-status';

export const metadata: Metadata = { title: 'Ubah Data Kucing' };

const kartu = 'rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8';

export default async function HalamanKucing({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['admin']);
  const { id } = await params;
  const baru = (await searchParams).baru === '1';

  const kucing = await detailKucingAdmin(id);
  if (!kucing) notFound();

  const [kampus, lokasi, riwayat] = await Promise.all([daftarKampus(), daftarLokasi(), riwayatStatus(kucing.id_kucing)]);
  const publik = kucing.status_kucing === 'Tersedia' || kucing.status_kucing === 'Terdata';

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Link href="/admin/kucing" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-magenta"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Kembali ke daftar kucing</Link>

      {baru && <KotakSukses>Data kucing tersimpan dengan kode {kucing.kode_kucing}.</KotakSukses>}

      <section className={kartu}>
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">{kucing.nama_kucing}</h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
              <span className="rounded border border-line bg-cream px-2 py-0.5 font-mono font-bold text-ink">{kucing.kode_kucing}</span>
              <LencanaStatus status={kucing.status_kucing} label={kucing.status_label} />
            </p>
          </div>
          {publik && (
            <Link href={`/kucing/${kucing.id_kucing}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-magenta hover:underline">
              Lihat di katalog <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </Link>
          )}
        </div>
        <FormKucing kampus={kampus} lokasi={lokasi} kucing={kucing} />
      </section>

      <section className={kartu} aria-labelledby="judul-galeri">
        <h3 id="judul-galeri" className="font-display text-base font-extrabold text-ink">Galeri Foto</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Foto utama tampil di katalog publik.</p>
        <GaleriAdmin idKucing={kucing.id_kucing} galeri={kucing.galeri} />
      </section>

      <section className={kartu} aria-labelledby="judul-status">
        <h3 id="judul-status" className="font-display text-base font-extrabold text-ink">Tandai Status</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Untuk kucing yang hilang, sudah tiada, atau ditemukan kembali. Tercatat dengan tanggal dan alasan.</p>
        <PanelStatus idKucing={kucing.id_kucing} status={kucing.status_kucing} />
      </section>

      <section className={kartu} aria-labelledby="judul-riwayat">
        <h3 id="judul-riwayat" className="mb-4 font-display text-base font-extrabold text-ink">Riwayat Status</h3>
        <RiwayatStatusKucing riwayat={riwayat} />
      </section>

      <section className="rounded-3xl border border-coral/30 bg-white p-6 shadow-card sm:p-8" aria-labelledby="judul-hapus">
        <h3 id="judul-hapus" className="font-display text-base font-extrabold text-coral">Hapus Data</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Untuk data yang salah input. Kucing yang sudah punya riwayat tidak dapat dihapus; ubah statusnya.</p>
        <HapusKucing idKucing={kucing.id_kucing} nama={kucing.nama_kucing} />
      </section>
    </div>
  );
}
