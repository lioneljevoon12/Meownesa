import { AlertTriangle, FileText, Heart } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Instagram } from '@/components/icons';
import { INSTAGRAM_BAWAAN, type InfoPublik } from '@/features/info/api';

export function DonasiBeranda({ info }: { info: InfoPublik | null }) {
  const d = info?.donasi;
  const adaRekening = !!(d?.tersedia && d.nomor_rekening);
  const instagram = info?.kontak.instagram_tautan || INSTAGRAM_BAWAAN;
  const formUrl = info?.pelaporan.form_url;

  return (
    <section id="donasi" className="scroll-mt-24 border-t border-line bg-cream-dark/50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-stretch gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-magenta">
                <Heart className="h-3.5 w-3.5 fill-magenta text-magenta" aria-hidden />
                <span>Dukung Operasional Satwa</span>
              </div>
              <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Kanal Donasi Resmi Jaga Satwa UNESA</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                Seluruh donasi dari Sobat Jagat 100% digunakan untuk pembiayaan pakan harian (dry &amp; wet food), biaya sterilisasi klinik, pengobatan kucing sakit, dan pengadaan kalung reflektif.
              </p>

              <div className="my-6 grid gap-3.5 sm:grid-cols-2">
                {adaRekening ? (
                  <div className="flex flex-col justify-between rounded-2xl border border-line bg-cream p-4">
                    <div>
                      <span className="block text-[11px] font-bold uppercase text-magenta">{d?.bank ?? 'Rekening donasi'}</span>
                      <span className="mt-0.5 block font-display text-lg font-extrabold tracking-wider text-ink">{d?.nomor_rekening}</span>
                      {d?.atas_nama && <span className="block text-[11px] text-ink-muted">a.n. {d.atas_nama}</span>}
                    </div>
                    <CopyButton teks={(d?.nomor_rekening ?? '').replace(/\D/g, '')} label="Salin No. Rekening" />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-line bg-cream p-4 text-xs text-ink-muted sm:col-span-2">Nomor rekening donasi belum dipublikasikan. Hubungi Jaga Satwa lewat Instagram.</div>
                )}

                {d?.tersedia && d.qris_url && (
                  <div className="flex flex-col items-center justify-between rounded-2xl border border-line bg-cream p-4">
                    <span className="mb-2 block self-start text-[11px] font-bold uppercase text-coral">QRIS</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.qris_url} alt="Kode QRIS donasi Jaga Satwa UNESA" loading="lazy" className="h-36 w-36 rounded-xl border border-line bg-white object-contain p-1" />
                  </div>
                )}
              </div>

              {d?.tersedia && d.catatan && <p className="mb-4 text-xs text-ink-muted">{d.catatan}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-magenta-50 p-3.5 text-xs text-ink-muted">
              <span>Konfirmasi donasi via Direct Message (DM):</span>
              <a href={instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-bold text-magenta hover:underline">
                <Instagram className="h-3.5 w-3.5" aria-hidden />
                <span>@jagasatwa.unesa ↗</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-line bg-gradient-to-br from-white to-magenta-50 p-6 shadow-card sm:p-8 lg:col-span-5">
            <div>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/15 text-coral">
                <AlertTriangle className="h-6 w-6" aria-hidden />
              </div>
              <h2 className="font-display text-2xl font-extrabold text-ink">Pelaporan Kucing Sakit / Terlantar</h2>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                Menemukan kucing kampus yang terluka, sakit parah, atau butuh pertolongan darurat di Kampus Ketintang atau Lidah Wetan?
              </p>

              <div className="mt-4 rounded-2xl border border-line bg-white p-3.5 text-xs leading-relaxed text-ink-light">
                <strong>Catatan Sistem:</strong> {info?.pelaporan.catatan ?? 'MeowNesa bukan aplikasi rescue umum. Segala bentuk pelaporan satwa darurat ditangani langsung oleh tim lapangan melalui formulir Google Form resmi Jaga Satwa UNESA.'}
              </div>
            </div>

            {formUrl && (
              <div className="pt-6">
                <a
                  href={formUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-coral py-3.5 text-center text-sm font-bold text-white shadow-md transition hover:bg-coral/90 hover:shadow-lg"
                >
                  <FileText className="h-4 w-4" aria-hidden />
                  <span>Buka Google Form Pelaporan Rescue</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
