import Image from 'next/image';

interface Props {
  lencana: string;
  judul: string;
  deskripsi?: string;
  children: React.ReactNode;
}

/** Kartu putih bermerek untuk semua halaman auth (prototipe: kartu login admin). */
export function KartuAuth({ lencana, judul, deskripsi, children }: Props) {
  return (
    <div className="flex w-full flex-col gap-6 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 flex items-center gap-2.5">
          <Image src="/images/meownesa-logo.png" alt="MeowNesa" width={110} height={28} className="h-7 w-auto brightness-0" />
          <span className="select-none text-xs font-bold text-ink/20" aria-hidden>✕</span>
          <Image src="/images/jagasatwa-logo.png" alt="Jaga Satwa UNESA" width={100} height={24} className="h-6 w-auto brightness-0" />
        </div>
        <span className="mb-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-magenta">
          {lencana}
        </span>
        <h1 className="font-display text-2xl font-extrabold text-ink">{judul}</h1>
        {deskripsi && <p className="mt-1 text-xs text-ink-muted">{deskripsi}</p>}
      </div>
      {children}
    </div>
  );
}
