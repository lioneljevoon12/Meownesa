import { namaHakAkses } from '../helpers';
import type { HakAkses } from '../types';

/** Hak akses melekat pada peran (RBAC) dan tidak diubah per akun; ditampilkan apa adanya dari backend. */
export function MatriksAkses({ data }: { data: HakAkses[] }) {
  return (
    <section aria-labelledby="judul-hak-akses" className="flex flex-col gap-4">
      <div>
        <h2 id="judul-hak-akses" className="font-display text-lg font-extrabold text-ink">Hak akses per peran</h2>
        <p className="text-xs text-ink-muted">Hak akses melekat pada peran dan tidak diubah per akun.</p>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {data.map((h) => (
          <li key={h.role} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-ink">{h.role_label}</h3>
              <span className="font-mono text-[11px] text-ink-muted">{h.jumlah_akun} akun</span>
            </div>
            <p className="text-xs leading-relaxed text-ink-muted">{h.keterangan}</p>
            <ul className="flex flex-wrap gap-1.5">
              {h.akses.map((a) => (
                <li key={a} title={a} className="rounded-md border border-line bg-cream/50 px-2 py-0.5 text-[11px] font-semibold text-ink">{namaHakAkses(a)}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
