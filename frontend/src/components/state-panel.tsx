import type { LucideIcon } from 'lucide-react';

interface Props {
  icon: LucideIcon;
  judul: string;
  children?: React.ReactNode;
  aksi?: React.ReactNode;
}

/** Keadaan kosong atau galat: ikon, satu kalimat, satu aksi. */
export function StatePanel({ icon: Icon, judul, children, aksi }: Props) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-dark px-6 py-16 text-center">
      <Icon size={32} strokeWidth={1.5} className="text-ink-muted" aria-hidden />
      <h2 className="mt-4 font-display text-lg font-semibold text-ink">{judul}</h2>
      {children && <p className="mt-1 max-w-sm text-sm text-ink-light">{children}</p>}
      {aksi && <div className="mt-6">{aksi}</div>}
    </div>
  );
}
