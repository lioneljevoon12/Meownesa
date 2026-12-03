import { FileText, Home, Megaphone, Syringe, Utensils } from 'lucide-react';
import Image from 'next/image';
import { Instagram } from '@/components/icons';
import { INSTAGRAM_BAWAAN } from '@/features/info/api';

const KEGIATAN = [
  { ikon: Utensils, judul: 'Feeding Rutin', ket: 'Pagi & Sore Hari' },
  { ikon: Syringe, judul: 'Steril & Vaksin', ket: 'Mitra Nusantara Vet' },
  { ikon: Home, judul: 'Adopsi Terverifikasi', ket: 'Screening & Monitoring' },
  { ikon: Megaphone, judul: 'Edukasi Kampus', ket: 'Stop Buang Kucing' },
];

export function Tentang({ instagramUrl, formUrl }: { instagramUrl?: string | null; formUrl?: string | null }) {
  return (
    <section id="jagasatwa" className="relative overflow-hidden bg-magenta py-16 text-white sm:py-20">
      <div className="pointer-events-none absolute -bottom-8 -right-8 select-none opacity-15" aria-hidden>
        <Image src="/images/icon-head.png" alt="" width={320} height={320} className="h-auto w-72 rotate-12 object-contain brightness-0 invert sm:w-80" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
          <Image src="/images/jagasatwa-logo.png" alt="Logo Jaga Satwa UNESA" width={200} height={80} className="h-16 w-auto object-contain sm:h-20" />

          <span className="rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-sun">Komunitas Peduli Satwa Kampus</span>

          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-5xl">&quot;Hewan Sejahtera, Hidup Gembira&quot;</h2>

          <p className="text-sm leading-relaxed text-white/85 sm:text-base">
            Jaga Satwa UNESA adalah komunitas mahasiswa dan civitas akademika Universitas Negeri Surabaya yang bergerak di bidang perlindungan, feeding rutin, sterilisasi populasi, serta edukasi
            anti-penelantaran satwa di lingkungan kampus.
          </p>

          <ul className="my-4 grid w-full grid-cols-2 gap-3 text-ink sm:grid-cols-4">
            {KEGIATAN.map((k) => (
              <li key={k.judul} className="rounded-2xl bg-white p-4 text-center shadow-sm">
                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-magenta-50 text-magenta">
                  <k.ikon className="h-5 w-5" aria-hidden />
                </div>
                <span className="block text-xs font-bold">{k.judul}</span>
                <span className="text-[10px] text-ink-muted">{k.ket}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs font-bold">
            <a href={instagramUrl || INSTAGRAM_BAWAAN} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-sun px-6 py-3 text-ink shadow-md transition hover:bg-sun-light">
              <Instagram className="h-4 w-4" aria-hidden />
              <span>Instagram @jagasatwa.unesa</span>
            </a>
            {formUrl && (
              <a href={formUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-white transition hover:bg-white/20">
                <FileText className="h-4 w-4" aria-hidden />
                <span>Formulir Pelaporan Rescue ↗</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
