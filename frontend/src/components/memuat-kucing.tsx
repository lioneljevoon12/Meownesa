/** Animasi memuat: jejak kaki kucing yang muncul bergantian. Berhenti bergerak bila pengguna memilih gerak minimal. */
export function MemuatKucing({ label = 'Memuat', kecil = false }: { label?: string; kecil?: boolean }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-3 ${kecil ? 'py-16' : 'min-h-[60vh]'}`}>
      <div className="flex items-end gap-3" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <svg
            key={i}
            viewBox="0 0 32 32"
            className={`jejak-kaki h-7 w-7 text-magenta ${i % 2 ? '-translate-y-3' : ''}`}
            style={{ animationDelay: `${i * 0.18}s` }}
            fill="currentColor"
          >
            <ellipse cx="16" cy="21" rx="7.5" ry="6" />
            <ellipse cx="6.5" cy="13" rx="3" ry="4" />
            <ellipse cx="12.5" cy="7.5" rx="3" ry="4.2" />
            <ellipse cx="19.5" cy="7.5" rx="3" ry="4.2" />
            <ellipse cx="25.5" cy="13" rx="3" ry="4" />
          </svg>
        ))}
      </div>
      <p className="text-xs font-semibold text-ink-muted">{label}</p>
    </div>
  );
}
