import Link from 'next/link';
import type { StatistikDashboard } from '../types';

interface Kampus {
  id_kampus: number;
  nama_kampus: string;
  jumlah_kucing: number;
}

const WARNA = ['bg-magenta', 'bg-sun', 'bg-coral', 'bg-purple-500', 'bg-blue-500'];
const TEKS_WARNA = ['text-magenta', 'text-sun-dark', 'text-coral', 'text-purple-700', 'text-blue-700'];

function Batang({ label, nilai, total, indeks }: { label: string; nilai: number; total: number; indeks: number }) {
  const persen = total > 0 ? Math.round((nilai / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs font-semibold">
        <span>{label}</span>
        <span className={`font-bold ${TEKS_WARNA[indeks % TEKS_WARNA.length]}`}>{nilai} Kucing ({persen}%)</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full border border-line bg-cream" role="img" aria-label={`${label}: ${nilai} kucing, ${persen} persen`}>
        <div className={`h-full rounded-full ${WARNA[indeks % WARNA.length]}`} style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

/** Persebaran kucing per kampus (data peta publik) dan rincian status kucing (dari statistik dashboard). */
export function RingkasanPopulasi({ kampus, perStatus }: { kampus: Kampus[] | null; perStatus: StatistikDashboard['metrik']['total_kucing']['per_status'] }) {
  const daftar = (kampus ?? []).filter((k) => k.jumlah_kucing > 0);
  const total = daftar.reduce((n, k) => n + k.jumlah_kucing, 0);
  const status = Object.entries(perStatus).filter(([, n]) => n > 0);
  const totalStatus = status.reduce((n, [, v]) => n + v, 0);

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
      <div>
        <h2 className="font-display text-base font-bold text-ink">Persebaran Wilayah Kampus</h2>
        <p className="text-xs text-ink-muted">Distribusi kucing binaan resmi Jaga Satwa UNESA</p>
      </div>

      {kampus === null ? (
        <p className="text-xs text-ink-muted">Data persebaran belum dapat dimuat.</p>
      ) : daftar.length === 0 ? (
        <p className="text-xs text-ink-muted">Belum ada kucing yang terhubung ke lokasi kampus.</p>
      ) : (
        <div className="space-y-2.5">
          {daftar.map((k, i) => <Batang key={k.id_kampus} label={k.nama_kampus} nilai={k.jumlah_kucing} total={total} indeks={i} />)}
        </div>
      )}

      {status.length > 0 && (
        <div className="border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-ink">Status Kucing</h3>
            <Link href="/admin/kucing" className="text-[11px] font-bold text-magenta hover:underline">Kelola →</Link>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
            {status.map(([nama, n]) => (
              <div key={nama} className="flex items-center justify-between">
                <dt className="text-ink-muted">{nama}</dt>
                <dd className="font-mono font-bold text-ink">{n}</dd>
              </div>
            ))}
            <div className="col-span-2 flex items-center justify-between border-t border-line pt-1.5">
              <dt className="font-bold text-ink">Seluruh data</dt>
              <dd className="font-mono font-bold text-ink">{totalStatus}</dd>
            </div>
          </dl>
        </div>
      )}
    </section>
  );
}
