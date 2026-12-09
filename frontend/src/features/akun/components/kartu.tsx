import type { LucideIcon } from 'lucide-react';

interface Props {
  ikon: LucideIcon;
  judul: string;
  deskripsi?: string;
  children: React.ReactNode;
}

/** Bagian kartu putih pada halaman Akun Saya (gaya kartu panel admin prototipe). */
export function KartuAkun({ ikon: Ikon, judul, deskripsi, children }: Props) {
  return (
    <section className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <div className="mb-5 flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-magenta-50 text-magenta">
          <Ikon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-lg font-extrabold text-ink">{judul}</h2>
          {deskripsi && <p className="mt-0.5 text-xs text-ink-muted">{deskripsi}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
