const KELAS: Record<string, string> = {
  Tersedia: 'border-sun-dark/30 bg-sun-light text-ink',
  Terdata: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  'Proses Screening': 'border-magenta/20 bg-magenta-50 text-magenta',
  Diadopsi: 'border-line-dark bg-cream-dark text-ink-light',
  Hilang: 'border-coral/30 bg-coral-light text-coral',
  Almarhum: 'border-line-dark bg-ink/5 text-ink-muted',
};

/** Status kucing sebagai pil kecil; satu warna per arti status. */
export function LencanaStatus({ status, label }: { status: string; label?: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold ${KELAS[status] ?? 'border-line bg-cream text-ink'}`}>
      {label ?? status}
    </span>
  );
}
