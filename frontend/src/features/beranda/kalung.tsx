import { AlertCircle, AlertOctagon, CheckCircle, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import Image from 'next/image';
import { INSTAGRAM_BAWAAN } from '@/features/info/api';

export function Kalung({ instagramUrl }: { instagramUrl?: string | null }) {
  return (
    <section id="kalung" className="scroll-mt-24 border-y border-line bg-white py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border-2 border-magenta/20 bg-cream shadow-card">
              <Image
                src="/images/kampanye/stop-kalung-cover.jpeg"
                alt="Kampanye Kalung Kucing UNESA"
                width={800}
                height={1000}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="h-auto w-full object-cover"
              />
              <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-coral px-3 py-1 text-xs font-extrabold text-white shadow">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden />
                <span>PENTING UNTUK DIKETAHUI</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-magenta">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              <span>Edukasi Satwa UNESA</span>
            </div>

            <h2 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
              Kenapa Kucing UNESA Pakai Kalung? <br />
              <span className="text-magenta">Bukan Sekadar Aksesoris!</span>
            </h2>

            <p className="text-sm leading-relaxed text-ink-light sm:text-base">
              Setiap kucing asli UNESA yang sudah terdaftar dalam sistem Jaga Satwa dipakaikan kalung khusus. Kalung ini adalah <strong>tanda perlindungan hidup</strong> bagi anabul kampus kita:
            </p>

            <div className="grid gap-4 pt-2 sm:grid-cols-3">
              <div className="flex flex-col gap-2 rounded-2xl border border-line bg-cream p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sun/20 text-sun-dark">
                  <Sparkles className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-sm font-bold text-ink">Material Reflektif</h3>
                <p className="text-xs leading-relaxed text-ink-muted">Menyala saat terkena sorotan lampu motor/mobil di malam hari agar kucing tidak tertabrak.</p>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-line bg-cream p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-magenta-100 text-magenta">
                  <Tag className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-sm font-bold text-ink">Identitas &amp; Lokasi</h3>
                <p className="text-xs leading-relaxed text-ink-muted">Memuat kode ID kucing dan wilayah teritorialnya (Ketintang / Lidah Wetan) untuk penelusuran.</p>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl border border-line bg-cream p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="font-display text-sm font-bold text-ink">Tanda Sudah Steril</h3>
                <p className="text-xs leading-relaxed text-ink-muted">Menandai bahwa kucing sudah melalui program kebiri/steril guna mengontrol populasi liar secara manusiawi.</p>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-magenta/20 bg-magenta-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-coral/20 text-coral">
                  <AlertOctagon className="h-4 w-4" aria-hidden />
                </div>
                <p className="text-xs font-bold text-magenta-dark">Melihat seseorang melepas kalung kucing UNESA? Harap tegur secara santun atau laporkan ke pengurus!</p>
              </div>
              <a href={instagramUrl || INSTAGRAM_BAWAAN} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-extrabold text-magenta hover:underline">
                <span>Instagram @jagasatwa.unesa</span> ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
