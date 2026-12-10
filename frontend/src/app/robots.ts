import type { MetadataRoute } from 'next';
import { URL_SITUS } from '@/lib/situs';

/**
 * Hanya halaman publik yang boleh diindeks. Area staf dan adopter juga bertanda noindex lewat header dan metadata;
 * jalurnya sengaja TIDAK disebut di sini agar robots.txt tidak mengumumkan letak panel admin.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/sesi/', '/api/'] }],
    sitemap: `${URL_SITUS}/sitemap.xml`,
  };
}
