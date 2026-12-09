import { AlertTriangle, CreditCard, FileText, HeartHandshake, Info, MessageCircle, PieChart, ShieldCheck, Stethoscope, Tag, Utensils } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CopyButton } from '@/components/copy-button';
import { Instagram } from '@/components/icons';
import { infoPublik, INSTAGRAM_BAWAAN } from '@/features/info/api';

export const metadata: Metadata = {
  title: 'Kanal Donasi Resmi & Pelaporan',
  description: 'Rekening dan QRIS resmi Jaga Satwa UNESA untuk mendukung pakan, sterilisasi, dan pengobatan kucing kampus, serta kanal pelaporan kucing sakit atau terlantar.',
};

// Rekening dan kanal pelaporan diisi admin lewat konfigurasi backend; cukup disegarkan tiap 5 menit.
export const revalidate = 300;

const PENYALURAN = [
  { Ikon: Utensils, warna: 'bg-sun-light text-ink', judul: 'Pakan Harian (Street Feeding)', isi: 'Penyediaan dry food dan wet food bernutrisi di titik-titik kumpul kucing Ketintang & Lidah Wetan.' },
  { Ikon: Stethoscope, warna: 'bg-emerald-50 text-emerald-700 border border-emerald-200', judul: 'Sterilisasi & Vaksinasi Medis', isi: 'Bekerja sama secara resmi dengan Klinik Nusantara Vet untuk kontrol populasi sehat & bebas rabies.' },
  { Ikon: ShieldCheck, warna: 'bg-coral-light text-coral', judul: 'Pengobatan Darurat', isi: 'Biaya rawat inap, salep jamur/luka, obat flu, dan pertolongan pertama anabul kampus yang sakit.' },
  { Ikon: Tag, warna: 'bg-magenta-50 text-magenta border border-magenta/20', judul: 'Pengadaan Kalung Reflektif', isi: 'Identitas penanda steril sekaligus pelindung keselamatan kucing dari kendaraan di malam hari.' },
];

export default async function HalamanDonasi() {
  const info = await infoPublik().catch(() => null);
  const d = info?.donasi;
  const adaRekening = !!(d?.tersedia && d.nomor_rekening);
  const adaQris = !!(d?.tersedia && d.qris_url);
  const instagram = info?.kontak.instagram_tautan || INSTAGRAM_BAWAAN;
  const handle = info?.kontak.instagram ? `@${info.kontak.instagram}` : '@jagasatwa.unesa';
  const formUrl = info?.pelaporan.form_url;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <span className="font-bold text-magenta">Kanal Donasi Resmi</span>
      </nav>

      <div className="relative mb-10 overflow-hidden rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <div className="relative z-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3.5 py-1.5 text-xs font-bold text-magenta">
            <HeartHandshake className="h-4 w-4" aria-hidden />
            <span>Dukungan Operasional Kesejahteraan Satwa Kampus</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl lg:text-5xl">Kanal Donasi Resmi Jaga Satwa UNESA</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Seluruh donasi dari kalian akan 100% digunakan untuk pembiayaan pakan harian (dry &amp; wet food), biaya sterilisasi medis klinik dokter hewan, pengobatan anabul sakit, serta pengadaan kalung reflektif pengaman di lingkungan kampus.
          </p>
        </div>
        <div className="pointer-events-none absolute -bottom-10 -right-10 h-64 w-64 rounded-full bg-magenta/5 blur-2xl" aria-hidden />
      </div>

      <div className="mb-12 grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-6 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-magenta">Rekening Resmi Komunitas</span>
              <h2 className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl">Pilihan Saluran Donasi</h2>
              <p className="mt-1 text-xs text-ink-muted sm:text-sm">
                {adaRekening || adaQris ? 'Silakan transfer donasi terbaik Anda melalui rekening bank atau QRIS resmi di bawah ini:' : 'Informasi rekening donasi belum dipublikasikan oleh pengurus.'}
              </p>
            </div>

            {adaRekening || adaQris ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {adaRekening && (
                  <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-cream p-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-magenta">{d?.bank ?? 'Rekening Donasi'}</span>
                        <CreditCard className="h-4 w-4 text-magenta" aria-hidden />
                      </div>
                      <span className="mt-2 block font-display text-xl font-extrabold tracking-wider text-ink">{d?.nomor_rekening}</span>
                      {d?.atas_nama && <span className="mt-0.5 block text-xs font-medium text-ink-muted">a.n. {d.atas_nama}</span>}
                    </div>
                    <div className="[&>button]:mt-0 [&>button]:w-full">
                      <CopyButton teks={(d?.nomor_rekening ?? '').replace(/\D/g, '')} label="Salin No. Rekening" />
                    </div>
                  </div>
                )}

                {adaQris && (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-cream p-5">
                    <span className="self-start text-xs font-bold uppercase tracking-wider text-coral">QRIS</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d?.qris_url ?? ''} alt="Kode QRIS donasi Jaga Satwa UNESA" loading="lazy" className="h-44 w-44 rounded-xl border border-line bg-white object-contain p-1.5" />
                    <span className="text-[11px] text-ink-muted">Pindai dengan aplikasi bank atau e-wallet</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line-dark bg-cream p-5 text-xs text-ink-muted">Untuk saat ini, tanyakan rekening donasi langsung lewat Instagram resmi Jaga Satwa di bawah.</p>
            )}

            {d?.tersedia && d.catatan && <p className="text-xs leading-relaxed text-ink-muted">{d.catatan}</p>}

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-magenta/20 bg-magenta-50 p-4 text-xs text-ink sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <MessageCircle className="h-5 w-5 flex-shrink-0 text-magenta" aria-hidden />
                <span>Konfirmasi bukti transfer donasi via Direct Message (DM) Instagram:</span>
              </div>
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="flex w-fit flex-shrink-0 items-center gap-1 rounded-xl bg-magenta px-3.5 py-1.5 font-bold text-white shadow-sm transition hover:bg-magenta-dark">
                <Instagram className="h-3.5 w-3.5" aria-hidden />
                <span>{handle}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <h2 className="flex items-center gap-2 border-b border-line pb-3 font-display text-lg font-bold text-ink">
              <PieChart className="h-4 w-4 text-magenta" aria-hidden />
              <span>Penyaluran Dana Donasi</span>
            </h2>
            <ul className="space-y-3.5 text-xs text-ink-light">
              {PENYALURAN.map(({ Ikon, warna, judul, isi }) => (
                <li key={judul} className="flex items-start gap-3">
                  <div className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl ${warna}`}>
                    <Ikon className="h-3.5 w-3.5" aria-hidden />
                  </div>
                  <div>
                    <strong className="block text-xs font-semibold text-ink">{judul}</strong>
                    <span className="text-ink-muted">{isi}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-line bg-cream/60 p-5 text-xs leading-relaxed text-ink-muted">
            <strong className="mb-1 flex items-center gap-1.5 font-semibold text-ink">
              <Info className="h-3.5 w-3.5 text-magenta" aria-hidden />
              Catatan Sistem MeowNesa:
            </strong>
            MeowNesa bukan aplikasi payment gateway atau pengelola transaksi keuangan otomatis. Seluruh bantuan disalurkan langsung secara transparan kepada rekening pengurus komunitas Jaga Satwa UNESA.
          </div>
        </div>
      </div>

      <section id="lapor" className="scroll-mt-24 rounded-3xl border border-line bg-gradient-to-br from-white to-magenta-50 p-6 shadow-card sm:p-10">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/15 text-coral">
              <AlertTriangle className="h-6 w-6" aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Pelaporan Kucing Sakit / Terlantar</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">Menemukan kucing kampus yang terluka, sakit parah, atau butuh pertolongan darurat di Kampus Ketintang atau Lidah Wetan?</p>
            <div className="mt-4 rounded-2xl border border-line bg-white p-3.5 text-xs leading-relaxed text-ink-light">
              <strong>Catatan Sistem:</strong>{' '}
              {info?.pelaporan.catatan ?? 'MeowNesa bukan aplikasi rescue umum. Segala bentuk pelaporan satwa darurat ditangani langsung oleh tim lapangan melalui formulir Google Form resmi Jaga Satwa UNESA.'}
            </div>
          </div>
          <div className="md:col-span-4">
            {formUrl ? (
              <a href={formUrl} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-coral py-3.5 text-center text-sm font-bold text-white shadow-md transition hover:bg-coral/90 hover:shadow-lg">
                <FileText className="h-4 w-4" aria-hidden />
                <span>Buka Google Form Pelaporan Rescue</span>
              </a>
            ) : (
              <p className="rounded-2xl border border-dashed border-line-dark bg-white p-4 text-center text-xs text-ink-muted">
                Formulir pelaporan belum dipublikasikan. Hubungi tim lewat{' '}
                <a href={instagram} target="_blank" rel="noopener noreferrer" className="font-bold text-magenta hover:underline">
                  Instagram
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
