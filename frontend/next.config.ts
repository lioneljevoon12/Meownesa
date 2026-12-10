import type { NextConfig } from 'next';

const backend = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');
const produksi = process.env.NODE_ENV === 'production';

/** Origin backend untuk gambar: foto kucing, sampul artikel, dan QRIS datang sebagai URL absolut dari API. */
const originBackend = (() => {
  try {
    return new URL(backend).origin;
  } catch {
    return '';
  }
})();

/**
 * Content Security Policy. Skrip inline masih diizinkan karena Next.js menyisipkan skrip hidrasi tanpa nonce pada
 * halaman yang di-cache; selebihnya dikunci: tanpa objek/plugin, tanpa pembingkaian oleh situs lain, formulir dan
 * koneksi hanya ke asal sendiri (browser memanggil /api/* lewat rewrite di bawah, bukan langsung ke backend).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${produksi ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https: ${originBackend}`.trim(),
  "font-src 'self' data:",
  `connect-src 'self'${produksi ? '' : ' ws: wss:'}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(produksi ? ['upgrade-insecure-requests'] : []),
].join('; ');

const headerKeamanan = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  ...(produksi ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }] : []),
];

const config: NextConfig = {
  // Jangan membocorkan nama dan versi framework lewat header X-Powered-By.
  poweredByHeader: false,
  // Metadata halaman dinamis (kucing, artikel) selalu ada di <head> untuk semua pengunjung. Bawaan Next.js menaruhnya di <body>
  // (streaming) bagi peramban biasa; itu sah, tetapi pemeriksa SEO dan pratinjau tautan tertentu hanya membaca <head>.
  htmlLimitedBots: /.*/,
  // Browser hanya bicara ke domain frontend; /api/* diteruskan ke Laravel (tanpa CORS).
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/storage/:path*', destination: `${backend}/storage/:path*` },
    ];
  },
  async redirects() {
    // Roadmap menyebut /aktivasi, tetapi tautan email backend memakai /aktivasi-akun; keduanya diterima.
    return [{ source: '/aktivasi', destination: '/aktivasi-akun', permanent: false }];
  },
  async headers() {
    return [
      { source: '/:path*', headers: headerKeamanan },
      // Area staf dan halaman masuk tidak untuk mesin pencari (tanpa mengumumkan jalurnya di robots.txt).
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }] },
      // Service worker: selalu diperiksa ulang ke server (versi baru harus cepat sampai) dan boleh mengatur seluruh situs.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' }, { key: 'Service-Worker-Allowed', value: '/' }] },
      { source: '/masuk', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default config;
