import type { MetadataRoute } from 'next';
import { daftarArtikel } from '@/features/artikel/api';
import { daftarKucing } from '@/features/kucing/api';
import { URL_SITUS } from '@/lib/situs';

// Disusun ulang paling cepat tiap jam: katalog berubah pelan, dan sitemap tidak perlu real-time.
export const revalidate = 3600;

const MAKS_HALAMAN = 20;

/** Kumpulkan semua halaman daftar API sampai habis (dibatasi agar permintaan tak liar bila data sangat besar). */
async function semua<T>(ambil: (halaman: number) => Promise<{ data: T[]; akhir: number }>): Promise<T[]> {
  const hasil: T[] = [];
  for (let h = 1; h <= MAKS_HALAMAN; h++) {
    const { data, akhir } = await ambil(h);
    hasil.push(...data);
    if (h >= akhir) break;
  }
  return hasil;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const statis: MetadataRoute.Sitemap = ['', '/kucing', '/artikel', '/adopsi', '/donasi'].map((p) => ({
    url: `${URL_SITUS}${p}`,
    changeFrequency: p === '' || p === '/kucing' ? 'daily' : 'weekly',
    priority: p === '' ? 1 : 0.8,
  }));

  // Bila backend sedang mati saat sitemap disusun, sitemap tetap sah (hanya halaman tetap) dan disusun ulang berikutnya.
  const [kucing, artikel] = await Promise.all([
    semua((h) => daftarKucing({ page: String(h) }, 50).then((r) => ({ data: r.kucing, akhir: r.meta.halaman_akhir }))).catch(() => []),
    semua((h) => daftarArtikel({ page: String(h) }, 50).then((r) => ({ data: r.artikel, akhir: r.meta.halaman_akhir }))).catch(() => []),
  ]);

  return [
    ...statis,
    ...kucing.map((k) => ({ url: `${URL_SITUS}/kucing/${k.id_kucing}`, changeFrequency: 'weekly' as const, priority: 0.6 })),
    ...artikel.map((a) => ({ url: `${URL_SITUS}/artikel/${a.slug}`, lastModified: a.tanggal_diterbitkan ?? undefined, changeFrequency: 'monthly' as const, priority: 0.6 })),
  ];
}
