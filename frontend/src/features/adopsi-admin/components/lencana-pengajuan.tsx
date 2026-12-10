import { NAMA_STATUS } from '../helpers';

const KELAS: Record<string, string> = {
  MENUNGGU: 'border-sun-dark/30 bg-sun-light text-ink',
  SCREENING: 'border-magenta/20 bg-magenta-50 text-magenta',
  DISETUJUI: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  SELESAI: 'border-line-dark bg-cream-dark text-ink-light',
  DITOLAK: 'border-coral/30 bg-coral-light text-coral',
  DIBATALKAN: 'border-line-dark bg-ink/5 text-ink-muted',
};

export function LencanaPengajuan({ status }: { status: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold ${KELAS[status] ?? 'border-line bg-cream text-ink'}`}>
      {NAMA_STATUS[status] ?? status}
    </span>
  );
}

const HASIL: Record<string, string> = {
  Lolos: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Ragu: 'bg-sun-light text-ink border-sun-dark/30',
  'Tidak Lolos': 'bg-coral-light text-coral border-coral/30',
};

export function LencanaHasil({ hasil }: { hasil: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-bold ${HASIL[hasil] ?? 'border-line bg-cream text-ink'}`}>{hasil}</span>;
}
