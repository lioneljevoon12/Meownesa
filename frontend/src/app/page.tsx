import Link from 'next/link';

// Placeholder Tahap 0: landing sebenarnya (hero, statistik, katalog unggulan, artikel) dibangun di Tahap 1.
export default function Beranda() {
  return (
    <section className="border-b border-line/60 bg-cream py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-magenta">Jaga Satwa UNESA</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          Kenali, rawat, dan adopsi <span className="text-magenta">kucing kampus</span>.
        </h1>
        <p className="mt-4 max-w-xl text-ink-light">Fondasi frontend sudah berdiri. Halaman publik menyusul pada tahap berikutnya.</p>
        <Link href="/kucing" className="mt-8 inline-block rounded-full bg-magenta px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-magenta-dark">
          Lihat kucing
        </Link>
      </div>
    </section>
  );
}
