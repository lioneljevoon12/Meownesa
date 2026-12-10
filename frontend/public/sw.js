/*
 * Service worker MeowNesa (mode lapangan). Tujuannya sempit dan disengaja:
 *  1. Cangkang aplikasi (JS/CSS/font ber-hash di /_next/static, ikon, logo) disimpan agar halaman lapangan bisa dibuka offline.
 *  2. Halaman /admin/lapangan disimpan setelah pernah dibuka (network-first, jadi selalu versi terbaru bila ada sinyal).
 *     Halaman admin lain TIDAK disimpan: berisi data pribadi (pelamar adopsi, dst.) yang tidak boleh tertinggal di perangkat.
 *  3. Panggilan API (/sesi/api, /api) TIDAK pernah dicegat: antrean tulis dan salinan data diurus aplikasi lewat IndexedDB.
 * Naikkan VERSI bila logika di sini berubah; cache lama dibuang saat aktivasi.
 */
const VERSI = 'v1';
const CACHE_STATIS = `meownesa-statis-${VERSI}`;
const CACHE_HALAMAN = `meownesa-halaman-${VERSI}`;
const HALAMAN_LAPANGAN = '/admin/lapangan';
const BATAS_TUNGGU_JARINGAN_MS = 4000;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const nama = await caches.keys();
      await Promise.all(nama.filter((n) => n.startsWith('meownesa-') && ![CACHE_STATIS, CACHE_HALAMAN].includes(n)).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

const aset = (url) => url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/') || url.pathname.startsWith('/images/') || url.pathname === '/manifest.webmanifest';

async function cacheFirst(req) {
  const cache = await caches.open(CACHE_STATIS);
  const ada = await cache.match(req);
  if (ada) return ada;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

/**
 * Navigasi di bawah /admin. Halaman lapangan: jaringan dulu, tetapi menyerah ke salinan bila lambat (sinyal "penuh tapi
 * mati" di lapangan) atau putus. Halaman admin lain: jaringan saja; bila putus, petugas dialihkan ke halaman lapangan
 * (satu-satunya yang berfungsi offline) alih-alih melihat error peramban.
 */
async function halaman(req) {
  const cache = await caches.open(CACHE_HALAMAN);
  const lapangan = new URL(req.url).pathname === HALAMAN_LAPANGAN;

  try {
    const jaringan = fetch(req).then((res) => {
      // Hanya simpan jawaban sah halaman lapangan. Pengalihan (mis. ke /masuk saat sesi habis) bukan halaman lapangan.
      if (lapangan && res.ok && !res.redirected) cache.put(HALAMAN_LAPANGAN, res.clone());
      return res;
    });
    if (!lapangan || !(await cache.match(HALAMAN_LAPANGAN))) return await jaringan;
    jaringan.catch(() => {}); // bila kalah balapan, galatnya tidak perlu muncul sebagai "unhandled"
    return await Promise.race([jaringan, new Promise((_, tolak) => setTimeout(tolak, BATAS_TUNGGU_JARINGAN_MS))]);
  } catch {
    if (!lapangan) return Response.redirect(new URL(HALAMAN_LAPANGAN, self.location.origin).href, 302);
    const salinan = await cache.match(HALAMAN_LAPANGAN);
    return salinan ?? new Response('Anda sedang offline dan mode lapangan belum pernah dibuka di perangkat ini. Hubungkan ke internet sekali, lalu buka /admin/lapangan.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' && url.pathname.startsWith('/admin')) {
    e.respondWith(halaman(req));
    return;
  }
  if (aset(url)) e.respondWith(cacheFirst(req).catch(() => Response.error()));
});
