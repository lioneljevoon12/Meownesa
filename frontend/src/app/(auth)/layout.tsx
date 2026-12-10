import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

/**
 * Kerangka halaman masuk, aktivasi, dan reset password (prototipe src/admin/index.html): latar bercahaya lembut,
 * tautan kembali ke situs publik, kartu di tengah. Tanpa header/footer situs: ini bukan bagian dari penelusuran publik.
 */
export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-1 flex-col justify-between overflow-hidden">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-magenta/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sun/15 blur-3xl" aria-hidden />

      <header className="z-10 mx-auto flex w-full max-w-7xl items-center justify-between p-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white/80 px-4 py-2 text-xs font-bold text-ink shadow-sm backdrop-blur-sm transition hover:text-magenta"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Kembali ke Website Publik</span>
        </Link>
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Image src="/images/jagasatwa-logo.png" alt="" width={80} height={16} className="h-4 w-auto brightness-0" />
          <span className="hidden font-semibold sm:inline">Portal Resmi Jaga Satwa UNESA</span>
        </div>
      </header>

      <main id="konten" tabIndex={-1} className="z-10 outline-none mx-auto flex w-full max-w-md flex-1 items-center justify-center p-4">{children}</main>

      <footer className="z-10 p-6 text-center text-xs text-ink-muted">
        <p>© 2026 MeowNesa × Jaga Satwa UNESA. Dikelola oleh Tim Relawan &amp; Divisi Informasi UNESA.</p>
      </footer>
    </div>
  );
}
