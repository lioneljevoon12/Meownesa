import { ArrowRight, CheckCircle2, Heart, PawPrint, Search, TriangleAlert } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { kucingTersedia } from '@/features/adopsi/api';
import { FormAdopsi } from '@/features/adopsi/components/form-adopsi';
import type { Kucing } from '@/features/kucing/types';

export const metadata: Metadata = {
  title: 'Formulir Pengajuan Adopsi',
  description: 'Ajukan adopsi kucing kampus UNESA secara resmi tanpa membuat akun. Pantau prosesnya dengan nomor pengajuan dan kode tracking.',
};

type SearchParams = Promise<{ kucing?: string }>;

const ALUR = [
  { judul: 'Pengisian Formulir', isi: 'Mengisi data diri dan komitmen perawatan melalui formulir ini.' },
  { judul: 'Screening & Verifikasi', isi: 'Tim Jaga Satwa memeriksa kesiapan hunian, finansial, dan pemahaman adopter.' },
  { judul: 'Keputusan & Koordinasi', isi: 'Jika disetujui, relawan menghubungi via WhatsApp untuk jadwal antar.' },
  { judul: 'Serah Terima & Surat Perjanjian', isi: 'Kucing diantar ke rumah, tanda tangan surat adopsi, dan foto bersama.' },
  { judul: 'Monitoring Mingguan', isi: 'Adopter membagikan update kondisi anabul ke CP Jaga Satwa secara berkala.' },
];

export default async function HalamanAdopsi({ searchParams }: { searchParams: SearchParams }) {
  const { kucing: param } = await searchParams;
  const awal = param && /^\d+$/.test(param) ? Number(param) : null;

  let daftar: Kucing[] = [];
  let gagalMuat = false;
  try {
    daftar = await kucingTersedia();
  } catch {
    gagalMuat = true;
  }

  const awalTersedia = awal !== null && daftar.some((k) => k.id_kucing === awal);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <Link href="/kucing" className="hover:text-magenta">
          Informasi Kucing
        </Link>
        <span aria-hidden>/</span>
        <span className="font-bold text-magenta">Pengajuan Adopsi</span>
      </nav>

      <div className="relative mb-8 overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3.5 py-1.5 text-xs font-bold text-magenta">
            <Heart className="h-4 w-4 fill-magenta text-magenta" aria-hidden />
            <span>Program Adopsi Terverifikasi Jaga Satwa UNESA</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">Formulir Pengajuan Adopsi Kucing</h1>
          <p className="mt-3 text-xs leading-relaxed text-ink-muted sm:text-sm">
            Terima kasih atas kepedulian Anda untuk memberikan rumah yang penuh kasih bagi anabul kampus UNESA. Seluruh kucing yang terdaftar telah melalui pemeriksaan kesehatan berkala, divaksinasi, dan disterilisasi.
          </p>
        </div>
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-sun/10 blur-2xl" aria-hidden />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10 lg:col-span-8">
          {awal !== null && !awalTersedia && !gagalMuat && daftar.length > 0 && (
            <p role="status" className="flex items-start gap-2.5 rounded-2xl border border-sun bg-sun/15 p-4 text-xs font-semibold text-ink">
              <TriangleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
              <span>Kucing yang Anda pilih belum tersedia untuk diadopsi. Silakan pilih kucing lain di bawah ini.</span>
            </p>
          )}

          {gagalMuat ? (
            <StatePanel
              icon={PawPrint}
              judul="Daftar kucing belum bisa dimuat"
              aksi={
                <Link href="/adopsi" className="rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white transition hover:bg-magenta-dark">
                  Muat ulang
                </Link>
              }
            >
              Server sedang tidak dapat dihubungi. Coba lagi sebentar lagi.
            </StatePanel>
          ) : daftar.length === 0 ? (
            <StatePanel
              icon={PawPrint}
              judul="Belum ada kucing yang siap diadopsi"
              aksi={
                <Link href="/kucing" className="rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white transition hover:bg-magenta-dark">
                  Lihat semua kucing
                </Link>
              }
            >
              Pengajuan hanya dapat dilakukan pada kucing berstatus Siap Diadopsi. Cek lagi nanti.
            </StatePanel>
          ) : (
            <FormAdopsi kucing={daftar} awalId={awalTersedia ? awal : null} />
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:col-span-4">
          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
            <h3 className="flex items-center gap-2 border-b border-line pb-3 font-display text-base font-bold text-ink">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
              <span>Alur Resmi Adopsi Jaga Satwa</span>
            </h3>
            <ol className="ml-2 space-y-3.5 border-l-2 border-magenta/20 pl-4 text-xs text-ink-light">
              {ALUR.map((a, i) => (
                <li key={a.judul}>
                  <span className={`block font-bold ${i === 0 ? 'text-magenta' : 'text-ink'}`}>
                    {i + 1}. {a.judul}
                  </span>
                  <span className="text-[11px] text-ink-muted">{a.isi}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col gap-3 rounded-3xl border border-line bg-gradient-to-br from-magenta-50 to-white p-6 shadow-card">
            <div className="flex items-center gap-2 text-xs font-bold text-magenta">
              <Search className="h-4 w-4" aria-hidden />
              <span>Sudah Pernah Mengajukan?</span>
            </div>
            <h4 className="font-display text-base font-bold text-ink">Lacak Status Pengajuan Anda</h4>
            <p className="text-xs leading-relaxed text-ink-muted">Gunakan Nomor Pengajuan dan Kode Tracking Anda untuk memeriksa tahapan screening secara langsung.</p>
            <Link
              href="/adopsi/lacak"
              className="mt-2 flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-center text-xs font-bold text-magenta shadow-sm transition hover:border-magenta"
            >
              <span>Buka Halaman Pelacakan</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
