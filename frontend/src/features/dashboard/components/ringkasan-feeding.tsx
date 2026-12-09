import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { StatistikDashboard } from '../types';

/** Kemajuan feeding hari ini (dari statistik dashboard). Log per kucing ada di halaman Feeding. */
export function RingkasanFeeding({ feeding, tanggal }: { feeding: StatistikDashboard['metrik']['feeding_hari_ini']; tanggal: string }) {
  const bagian = [
    { nama: 'Tuntas', n: feeding.tuntas, bar: 'bg-emerald-500', teks: 'text-emerald-700' },
    { nama: 'Terjadwal', n: feeding.terjadwal, bar: 'bg-sun', teks: 'text-sun-dark' },
    { nama: 'Belum diberi', n: feeding.belum, bar: 'bg-coral', teks: 'text-coral' },
  ];
  const hari = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(`${tanggal}T00:00:00+07:00`));

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">Feeding Hari Ini</h2>
          <p className="text-xs text-ink-muted">{hari}</p>
        </div>
        <Link href="/admin/feeding" className="flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
          Buka Log Lengkap <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      {feeding.total === 0 ? (
        <p className="py-4 text-xs text-ink-muted">Belum ada jadwal feeding untuk hari ini.</p>
      ) : (
        <>
          <div className="flex h-3 w-full overflow-hidden rounded-full border border-line bg-cream" role="img" aria-label={`${feeding.tuntas} tuntas, ${feeding.terjadwal} terjadwal, ${feeding.belum} belum diberi dari ${feeding.total} sesi`}>
            {bagian.map((b) => b.n > 0 && <div key={b.nama} className={b.bar} style={{ width: `${(b.n / feeding.total) * 100}%` }} />)}
          </div>
          <dl className="grid grid-cols-3 gap-3">
            {bagian.map((b) => (
              <div key={b.nama} className="rounded-2xl border border-line bg-cream/60 p-3">
                <dt className="text-[11px] font-bold text-ink-muted">{b.nama}</dt>
                <dd className={`font-display text-2xl font-extrabold ${b.teks}`}>{b.n}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
