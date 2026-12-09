import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { wajibPeran } from '@/lib/sesi';
import { daftarKampus, daftarLokasi } from '@/features/kucing/api';
import { FormKucing } from '@/features/kucing-admin/components/form-kucing';

export const metadata: Metadata = { title: 'Tambah Kucing Baru' };

export default async function HalamanKucingBaru() {
  await wajibPeran(['admin']);
  const [kampus, lokasi] = await Promise.all([daftarKampus(), daftarLokasi()]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Link href="/admin/kucing" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-magenta"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Kembali ke daftar kucing</Link>
      <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h2 className="font-display text-xl font-extrabold text-ink">Tambah Kucing Baru</h2>
        <p className="mb-6 mt-0.5 text-xs text-ink-muted">Lengkapi profil kucing binaan. Foto dapat ditambahkan sekarang atau nanti dari halaman kucing.</p>
        <FormKucing kampus={kampus} lokasi={lokasi} />
      </section>
    </div>
  );
}
