import type { Metadata, Viewport } from 'next';
import { Baloo_2, Plus_Jakarta_Sans, Space_Mono } from 'next/font/google';
import { Suspense } from 'react';
import { IndikatorNavigasi } from '@/components/indikator-navigasi';
import './globals.css';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-baloo' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' });
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-space-mono' });

export const metadata: Metadata = {
  title: { default: 'MeowNesa × Jaga Satwa UNESA', template: '%s | MeowNesa' },
  description: 'Platform informasi populasi kucing dan adopsi kucing di Universitas Negeri Surabaya bersama komunitas Jaga Satwa UNESA.',
  icons: { icon: '/images/icon-head.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'MeowNesa', statusBarStyle: 'default' },
};

export const viewport: Viewport = { themeColor: '#B3184F' };

/** Kerangka dasar saja; banner, header, dan footer publik ada di app/(publik)/layout.tsx. Area masuk dan admin punya kerangka sendiri. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${baloo.variable} ${jakarta.variable} ${spaceMono.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden"><Suspense fallback={null}>
          <IndikatorNavigasi />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
