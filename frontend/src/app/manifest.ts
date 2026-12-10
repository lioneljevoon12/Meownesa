import type { MetadataRoute } from 'next';

/** Manifes PWA: memasang aplikasi ke layar utama dan membukanya langsung di mode lapangan. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MeowNesa × Jaga Satwa UNESA',
    short_name: 'MeowNesa',
    description: 'Catat feeding dan kesehatan kucing kampus, juga saat tidak ada sinyal.',
    lang: 'id',
    start_url: '/admin/lapangan',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#FBF6F1',
    theme_color: '#B3184F',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [{ name: 'Mode Lapangan', short_name: 'Lapangan', url: '/admin/lapangan' }],
  };
}
