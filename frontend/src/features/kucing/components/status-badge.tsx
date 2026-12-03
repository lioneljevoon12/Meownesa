interface Props {
  status: string;
  label: string;
}

/** Status sebagai titik kecil + teks. Hanya "Tersedia" yang berwarna. */
export function StatusBadge({ status, label }: Props) {
  const titik = status === 'Tersedia' ? 'bg-magenta' : 'bg-ink-muted/50';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-light">
      <span className={`h-1.5 w-1.5 rounded-full ${titik}`} aria-hidden />
      {label}
    </span>
  );
}
