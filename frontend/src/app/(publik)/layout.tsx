import { AnnouncementBar } from '@/components/announcement-bar';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { infoPublik } from '@/features/info/api';

/** Kerangka situs publik: banner pengumuman, header, dan footer. */
export default async function LayoutPublik({ children }: { children: React.ReactNode }) {
  // Tautan formulir pelaporan dan Instagram dikelola admin di backend; bila gagal diambil, tautannya disembunyikan.
  const info = await infoPublik().catch(() => null);

  return (
    <>
      <AnnouncementBar formUrl={info?.pelaporan.form_url} />
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter formUrl={info?.pelaporan.form_url} instagramUrl={info?.kontak.instagram_tautan} />
    </>
  );
}
