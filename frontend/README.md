# MeowNesa: Frontend

Aplikasi web Next.js 16 (App Router, React 19, TypeScript, Tailwind 3.4) untuk platform informasi populasi dan adopsi
kucing kampus UNESA bersama Jaga Satwa. Data datang dari API Laravel di `../backend/sources`.

## Menjalankan untuk pengembangan

Prasyarat: Node.js 20+ dan backend yang sudah berjalan (lihat bagian backend di bawah).

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local   # sesuaikan BACKEND_URL bila backend tidak di 127.0.0.1:8000
npm run dev                          # http://localhost:3000
npm run typecheck                    # pemeriksaan tipe (tsc --noEmit)
```

Backend untuk pengembangan: `cd backend/sources`, salin `.env.example` menjadi `.env`, atur `DB_*`, lalu `php artisan key:generate`,
`php artisan migrate --seed`, `php artisan serve` (port 8000).

## Variabel lingkungan

| Variabel | Wajib | Fungsi |
|---|---|---|
| `BACKEND_URL` | ya | Alamat backend yang dijangkau server Next.js. Dipakai untuk rewrite `/api` dan `/storage`, proksi sesi `/sesi/api`, dan asal gambar di CSP. |
| `SITE_URL` | produksi | Alamat publik situs (https, tanpa garis miring akhir). Dipakai untuk `metadataBase`, Open Graph, `robots.txt`, `sitemap.xml`. |

Keduanya dibaca saat **build**; ubah salah satunya lalu bangun ulang.

## Build dan menjalankan produksi

```powershell
cd frontend
npm ci
npm run build
npm run start    # port 3000; atur dengan: npx next start -p 8080
```

Catatan build: bila `node_modules` tidak berada di dalam folder proyek (mis. berupa junction), build Turbopack bisa gagal;
`npx next build --webpack` selalu bisa dipakai.

## Daftar periksa deploy

1. **HTTPS wajib.** Cookie sesi bernama `__Host-mn_sesi` (hanya diterima peramban lewat HTTPS, `Secure`, `HttpOnly`,
   `SameSite`), service worker/PWA hanya jalan di HTTPS, dan CSP memakai `upgrade-insecure-requests`. Pasang Next.js di
   belakang reverse proxy (Nginx/Caddy) yang mengakhiri TLS dan meneruskan `X-Forwarded-For` dan `X-Forwarded-Proto`.
2. **Backend** (`backend/sources/.env`):
   - `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://<domain backend>` (URL foto dibentuk dari nilai ini dan harus
     dapat dibuka peramban; domain ini otomatis diizinkan oleh CSP `img-src` frontend lewat `BACKEND_URL` bila sama, atau lewat `https:`).
   - `FRONTEND_URL=https://<domain frontend>` (tautan di email) dan `CORS_ALLOWED_ORIGINS` bila ada lebih dari satu domain.
   - `TRUSTED_PROXIES=<alamat server Next.js / reverse proxy>` agar IP pengunjung terbaca benar untuk pembatasan laju.
   - `MAIL_*` ke SMTP sungguhan (bawaannya hanya menulis ke log, sehingga undangan dan notifikasi tidak terkirim).
   - Basis data produksi: `php artisan migrate --force` (jangan `--seed` di produksi).
   - Penjadwal: cron `* * * * * php artisan schedule:run` (pengingat 08.00 WIB, kirim notifikasi, pembersihan privasi, pembersihan sinkron).
   - Batas unggah PHP (`upload_max_filesize` dan `post_max_size`) minimal 40M: kabar adopter membawa 3 foto @ 5 MB dan
     lampiran pengajuan adopsi juga besar. Server web (`client_max_body_size` di Nginx) harus sama longgar.
   - Berkas privat (lampiran adopsi, serah terima, foto kabar adopter) ada di `storage/app/private`: pastikan tidak
     dilayani web server dan ikut dicadangkan.
3. **Frontend**: `BACKEND_URL` mengarah ke backend (alamat internal boleh), `SITE_URL` berisi domain publik, lalu build.
4. **Setelah deploy**: buka `/robots.txt` dan `/sitemap.xml`, coba masuk sebagai admin, buka `/admin/lapangan` sekali
   saat daring (agar data dan cangkang tersimpan di perangkat), lalu uji mode pesawat di ponsel.

## Struktur singkat

- `src/app`: rute (publik di `(publik)`, masuk di `(auth)`, panel di `admin`, portal adopter di `adopter`, proksi sesi di `sesi`).
- `src/features/*`: logika dan komponen per fitur (kucing, adopsi, feeding, kesehatan, lapangan, dst.).
- `src/lib`: klien API, sesi (cookie httpOnly), peran, alamat situs.
- `public/sw.js`: service worker mode lapangan; `src/app/manifest.ts`: manifes PWA.

Peta pengerjaan lengkap ada di [`../ROADMAP-FRONTEND.md`](../ROADMAP-FRONTEND.md).
