import { Search } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { infoPublik, INSTAGRAM_BAWAAN } from '@/features/info/api';
import { Pelacakan } from '@/features/adopsi/components/pelacakan';

// Halaman ini memegang kode tracking: jangan diindeks dan jangan bocorkan lewat header Referer.
export const metadata: Metadata = {
  title: 'Lacak Status Pengajuan Adopsi',
  description: 'Periksa tahapan pengajuan adopsi kucing kampus UNESA dengan nomor pengajuan dan kode tracking.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function HalamanLacak() {
  const info = await infoPublik().catch(() => null);
  const kontak = info?.kontak.instagram_tautan ?? INSTAGRAM_BAWAAN;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <Link href="/adopsi" className="hover:text-magenta">
          Adopsi Kucing
        </Link>
        <span aria-hidden>/</span>
        <span className="font-bold text-magenta">Lacak Status Pengajuan</span>
      </nav>

      <div className="relative mb-8 overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3.5 py-1.5 text-xs font-bold text-magenta">
            <Search className="h-4 w-4" aria-hidden />
            <span>Sistem Pemantauan Status Pengajuan Adopsi</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">Lacak Proses Pengajuan Adopsi</h1>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
            Masukkan <strong>Nomor Pengajuan</strong> dan <strong>Kode Tracking</strong> yang Anda peroleh saat mengirimkan formulir untuk melihat tahapan screening dan jadwal serah terima anabul.
          </p>
        </div>
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-magenta/5 blur-2xl" aria-hidden />
      </div>

      <Pelacakan kontakUrl={kontak} />
    </div>
  );
}
