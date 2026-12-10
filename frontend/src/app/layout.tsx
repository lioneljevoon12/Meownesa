import type { Metadata, Viewport } from 'next';
import { Baloo_2, Plus_Jakarta_Sans, Space_Mono } from 'next/font/google';
import { Suspense } from 'react';
import { IndikatorNavigasi } from '@/components/indikator-navigasi';
import { DESKRIPSI_SITUS, NAMA_SITUS, URL_SITUS } from '@/lib/situs';
import './globals.css';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-baloo' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' });
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-space-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITUS),
  title: { default: NAMA_SITUS, template: '%s | MeowNesa' },
  description: DESKRIPSI_SITUS,
  applicationName: 'MeowNesa',
  // Ikon tab: berkas kecil khusus (21 KB), bukan logo 1,7 MB yang dulu dimuat di setiap halaman.
  icons: { icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }], apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'MeowNesa', statusBarStyle: 'default' },
  openGraph: {
    type: 'website',
    siteName: NAMA_SITUS,
    locale: 'id_ID',
    title: NAMA_SITUS,
    description: DESKRIPSI_SITUS,
    images: [{ url: '/images/hero-kucing.jpg', alt: 'Kucing kampus UNESA' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#B3184F' };

/** Kerangka dasar saja; banner, header, dan footer publik ada di app/(publik)/layout.tsx. Area masuk dan admin punya kerangka sendiri. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${baloo.variable} ${jakarta.variable} ${spaceMono.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden">
        <a href="#konten" className="sr-only z-[200] rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Lewati ke konten utama</a>
        <Suspense fallback={null}>
          <IndikatorNavigasi />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
