import type { Metadata } from 'next';
import { Baloo_2, Plus_Jakarta_Sans, Space_Mono } from 'next/font/google';
import './globals.css';
import { AnnouncementBar } from '@/components/announcement-bar';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { infoPublik } from '@/features/info/api';

const baloo = Baloo_2({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-baloo' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta' });
const spaceMono = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-space-mono' });

export const metadata: Metadata = {
  title: { default: 'MeowNesa × Jaga Satwa UNESA', template: '%s | MeowNesa' },
  description: 'Platform informasi populasi kucing dan adopsi kucing di Universitas Negeri Surabaya bersama komunitas Jaga Satwa UNESA.',
  icons: { icon: '/images/icon-head.png' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Tautan formulir pelaporan dan Instagram dikelola admin di backend; bila gagal diambil, tautannya disembunyikan.
  const info = await infoPublik().catch(() => null);

  return (
    <html lang="id" className={`${baloo.variable} ${jakarta.variable} ${spaceMono.variable}`}>
      <body className="flex min-h-screen flex-col overflow-x-hidden">
        <AnnouncementBar formUrl={info?.pelaporan.form_url} />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter formUrl={info?.pelaporan.form_url} instagramUrl={info?.kontak.instagram_tautan} />
      </body>
    </html>
  );
}
