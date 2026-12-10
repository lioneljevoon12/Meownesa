# ROADMAP PENGEMBANGAN FRONTEND MEOWNESA (MEOW-DEV-ROADMAP-FE)

> **Dokumen Rujukan:** Proposal Pengembangan Website MeowNesa (Kelompok 7, Pemrograman Web, D4 Manajemen Informatika, Fakultas Vokasi, Universitas Negeri Surabaya, 2026), prototipe UI di `Prototyping/Frontend Initial Overview/MeowNesa UI UX EARLY`, dan kontrak API di [ROADMAP-BACKEND.md](ROADMAP-BACKEND.md) (20 modul backend sudah selesai; koleksi Postman di `documentations/postman`).
> **Teknologi:** Next.js (App Router) + TypeScript + Tailwind CSS 3, ikon `lucide-react`, peta Leaflet, dibuat sebagai PWA di tahap akhir. Kode di folder `frontend/`.
> **Standar Penamaan Task:** `dev-frontend-00`, `dev-frontend-01`, dst. (sama dengan `dev-backend-xx`), dipakai pada pesan commit: `feat(frontend): [dev-frontend-01] ...`.
> **Alur kerja:** satu milestone dikerjakan sampai selesai (berjalan di browser + lolos `npm run typecheck` dan `npm run build`), diperbarui di dokumen ini, lalu di-commit langsung ke `main`.

---

## 📋 Daftar Milestone Frontend (Overview)

| Kode Task | Nama Milestone | Rujukan | Status |
|---|---|---|:---:|
| **dev-frontend-00** | Fondasi: Scaffold Next.js, Tema dari Prototipe, Klien API, Layout Publik | Prototipe (design-system), Bab 2.7 | ✅ **SELESAI** |
| **dev-frontend-01** | Beranda, Katalog Kucing, Detail Kucing, & Peta Persebaran | MEOW-F-01 s/d 06, F-38 s/d 40 | ✅ **SELESAI** |
| **dev-frontend-02** | Pengajuan Adopsi Publik (Formulir + Lampiran) & Pelacakan Status | MEOW-F-13 s/d 18, BR-03/04/14 | ✅ **SELESAI** |
| **dev-frontend-03** | Artikel & Edukasi, Informasi Donasi & Pelaporan | MEOW-F-34 s/d 37 | ✅ **SELESAI** |
| **dev-frontend-04** | Autentikasi & Kerangka Panel Admin (Login, Aktivasi, Lupa/Reset Password, Sesi) | MEOW-F-41 s/d 44, NF-01 s/d 03 | ✅ **SELESAI** |
| **dev-frontend-05** | Dashboard Admin & Notifikasi | MEOW-F-38, F-40, F-30 s/d 33 | ✅ **SELESAI** |
| **dev-frontend-06** | Manajemen Data Kucing (CRUD, Galeri Foto, Penandaan Status) | MEOW-F-01 s/d 06 (sisi admin) | ✅ **SELESAI** |
| **dev-frontend-07** | Antrean Adopsi Admin (Screening, Keputusan, Catatan, Serah Terima, BAST) | MEOW-F-19 s/d 24, BR-05 s/d 08 | ✅ **SELESAI** |
| **dev-frontend-08** | Feeding & Kesehatan Operasional (Rekap, Jatuh Tempo, Catat Massal) | MEOW-F-07 s/d 12 | ✅ **SELESAI** |
| **dev-frontend-09** | Pemantauan Pasca-Adopsi & Kotak Masuk Laporan Adopter | MEOW-F-25 s/d 29, BR-13 | ✅ **SELESAI** |
| **dev-frontend-10** | CMS Artikel Admin | MEOW-F-34 s/d 37 (sisi admin) | ⏳ Belum |
| **dev-frontend-11** | Laporan Bulanan, Tren, Ekspor CSV & Impor Feeding | Kebutuhan operasional | ⏳ Belum |
| **dev-frontend-12** | Super Admin (Akun Pengurus & Audit Log) | MEOW-F-41 s/d 44 | ⏳ Belum |
| **dev-frontend-13** | Portal Adopter (Kucing Saya & Kirim Laporan Kondisi) | MEOW-F-26, BR-13 | ⏳ Belum |
| **dev-frontend-14** | PWA Offline untuk Petugas Lapangan (Sinkronisasi, Antrean Tulis, Pasang ke Layar Utama) | Tujuan proyek: mobilitas lapangan | ⏳ Belum |
| **dev-frontend-15** | Penyempurnaan & Rilis (Aksesibilitas, SEO, Performa, Uji Alur, Deploy) | MEOW-NF-xx | ⏳ Belum |

**Urutan kerja:** 00 → 01 → 02 → 03 (seluruh sisi publik, tanpa login) → 04 → 05 → 06 → 07 → 08 → 09 → 10 → 11 → 12 → 13 → 14 → 15. Sisi publik didahulukan karena tidak butuh login dan paling cepat terlihat hasilnya; PWA offline dikerjakan setelah halaman admin yang akan di-offline-kan sudah jadi.

---

## 🧭 Konvensi Bersama (berlaku untuk semua milestone)

- **Struktur:** `frontend/src/app` (rute), `src/components` (komponen bersama), `src/lib` (klien API, util), `src/features/<fitur>` (komponen + tipe + pemanggil API per fitur, mulai dev-frontend-01).
- **Panggilan API:** hanya lewat `src/lib/api.ts` (pembungkus `{success, message, data, meta}`, galat 422 per field, 401 memicu keluar). Browser memanggil `/api/...` di domain frontend; `next.config.ts` meneruskannya ke Laravel (`BACKEND_URL`), sehingga tanpa urusan CORS.
- **Desain:** token warna/huruf dari prototipe (`magenta`, `sun`, `coral`, `cream`, `ink`, `line`; Baloo 2 + Plus Jakarta Sans + Space Mono). Tampilan mengikuti prototipe, diadaptasi agar responsif dan aksesibel.
- **Keadaan halaman:** setiap halaman berdata wajib punya keadaan *memuat*, *kosong*, *galat* (dengan tombol coba lagi), dan *berhasil*.
- **Formulir:** validasi sisi klien untuk kenyamanan, tetapi pesan galat dari backend (422) selalu ditampilkan di bawah field yang bersangkutan.
- **Keamanan:** isi artikel dirender sebagai Markdown (bukan HTML mentah); data pribadi (nama, kontak, alamat) tidak pernah ditaruh di URL atau log; peran diperiksa di sisi klien hanya untuk navigasi, keputusan akses tetap di backend.
- **Bahasa:** seluruh teks antarmuka berbahasa Indonesia.
- **Definisi selesai:** halaman jalan di browser (layar ponsel dan desktop), `npm run typecheck` dan `npm run build` lolos, kriteria keberhasilan di bawah tercentang, dokumen ini diperbarui, commit ke `main`.

---

## 🛠️ Rincian Milestone

### dev-frontend-00: Fondasi (Scaffold, Tema, Klien API, Layout Publik)

- **Tujuan:** landasan yang dipakai semua halaman berikutnya.
- **Isi:** proyek Next.js + TypeScript + Tailwind di `frontend/`; token desain dari prototipe; font (Baloo 2, Plus Jakarta Sans, Space Mono); klien API bertipe; header (navigasi + menu ponsel) dan footer sesuai prototipe; proksi `/api` ke backend; `.env.example`.
- **Kriteria Keberhasilan:**
  - [x] `npm run dev`, `npm run typecheck`, dan `npm run build` berjalan tanpa galat.
  - [x] Header dan footer tampil sesuai prototipe di ponsel maupun desktop.
  - [x] Panggilan `GET /api/...` dari browser sampai ke Laravel lewat proksi.
- **Catatan implementasi:** memakai Next.js 16 + React 19 + Tailwind 3.4 + TypeScript 5 (TypeScript 7 native ditunda: paket platformnya gagal dipasang di Windows). Instalasi npm di jaringan yang tidak stabil perlu `--fetch-retries`. Halaman beranda masih placeholder; landing sebenarnya di dev-frontend-01.
- **Target File:** `frontend/package.json`, `next.config.ts`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/lib/api.ts`, `src/components/site-header.tsx`, `site-footer.tsx`.

### dev-frontend-01: Beranda, Katalog, Detail Kucing, & Peta

- **Tujuan:** pengunjung dapat mengenal populasi kucing kampus dan menemukan kucing yang bisa diadopsi.
- **Halaman (mengikuti prototipe 100%):** `/` (bar pengumuman berputar, hero + "Cat of The Week", bento ekosistem, katalog kucing dengan pil filter dan pratinjau cepat, kampanye kalung, artikel terbaru, tentang Jaga Satwa, donasi dan pelaporan), `/kucing` (satu halaman, dua tampilan: katalog dengan filter + paginasi, dan peta persebaran dengan panel kucing per lokasi lewat `?view=map`), `/kucing/[id]` (galeri + lightbox, profil, catatan kesehatan dari backend, kotak adopsi bila Tersedia, kucing terkait), `/peta` (dialihkan ke `/kucing?view=map`).
- **API:** `GET /api/kucing`, `GET /api/kucing/{id}`, `GET /api/kampus`, `GET /api/lokasi`, `GET /api/peta/persebaran`, `GET /api/info-publik`. Daftar kucing mendukung ETag/304 (`cache.publik`).
- **Rujukan prototipe:** `index.html`, `src/cat-informations/*`.
- **Kriteria Keberhasilan:**
  - [x] Filter dan pencarian tercermin di URL (dapat dibagikan dan tombol kembali berfungsi).
  - [x] Hanya kucing yang dikembalikan backend yang tampil; perkiraan usia dan warna bulu ditampilkan bila ada.
  - [x] Peta menampilkan titik lokasi dengan jumlah kucing dan jumlah siap adopsi; klik titik menuju daftar kucing lokasi itu.
  - [x] Keadaan memuat/kosong/galat tersedia; gambar memakai `alt` yang bermakna.
- **Catatan implementasi:** teks, susunan, dan gaya mengikuti prototipe (`index.html`, `cat-informations/*`, `components/layout.js`); bagian yang datanya ada di backend diambil dari API (kucing, kampus, lokasi, peta, artikel unggulan, info publik), sisanya memakai teks prototipe. `/kucing` dan `/kucing/[id]` dirender di server dengan filter di URL; `/` disusun ulang tiap 60 detik (ISR) dan `info-publik` di-cache 5 menit. Peta memakai Leaflet + OpenStreetMap (koordinat backend berupa lintang/bujur, jadi peta ilustrasi SVG prototipe tidak dipakai) dan kategori spot prototipe dilewati karena backend belum menyimpannya. Chip kalung berwarna, sifat, dan vaksin per kucing di prototipe belum punya kolom di backend sehingga tidak ditampilkan; ditampilkan lewat kode kalung, warna bulu, dan riwayat kesehatan. Tautan donasi, pelaporan, dan Instagram hanya muncul bila admin mengisinya di backend. Foto memakai `<img>` dari URL absolut backend (`APP_URL` harus alamat publik backend). Tautan `/adopsi`, `/artikel`, `/donasi`, `/admin` baru hidup di milestone berikutnya.

### dev-frontend-02: Pengajuan Adopsi Publik & Pelacakan

- **Tujuan:** calon adopter mengajukan tanpa akun dan memantau statusnya.
- **Halaman (mengikuti prototipe):** `/adopsi` (pemilih kucing Tersedia dengan pencarian, `?kucing=ID` memilih kucing awal; formulir identitas + alamat + unggah KTP dan 2–4 foto rumah; layar sukses berisi nomor pengajuan dan kode tracking), `/adopsi/lacak` (satu halaman: formulir nomor + kode, lalu hasil berisi status, linimasa 4 tahap, lampiran, ganti/hapus lampiran, dan tarik pengajuan).
- **API:** `POST /api/adopsi/ajukan`, `POST /api/adopsi/upload-lampiran`, `GET /api/adopsi/tracking/{kode}`, `POST /api/adopsi/tracking/{kode}/tarik`, `DELETE /api/adopsi/tracking/{kode}/lampiran/{id}`.
- **Rujukan prototipe:** `src/adoption/apply.html`, `tracking.html`.
- **Kriteria Keberhasilan:**
  - [x] Setelah mengajukan, nomor pengajuan dan kode tracking ditampilkan jelas dengan tombol salin dan peringatan untuk menyimpannya.
  - [x] Validasi berkas (jenis dan ukuran) di klien; galat 422 dan pembatasan laju (429) ditampilkan dengan ramah.
  - [x] Halaman pelacakan menampilkan tanggal rencana penghapusan data (`akan_dihapus_pada`) dan pesan "data sudah dihapus" bila `data_dihapus`.
  - [x] Kode tracking tidak dimasukkan ke log atau analitik.
- **Catatan implementasi:** alur terverifikasi end-to-end terhadap backend uji (kirim pengajuan dengan 1 KTP + 3 foto rumah, lacak, hapus dan unggah lampiran, tarik pengajuan). Kode tracking dan nomor pengajuan hanya hidup di memori halaman: layar sukses menautkan ke `/adopsi/lacak#nomor=…&kode=…` (hash tidak pernah dikirim ke server, lalu dibersihkan dari URL), halaman pelacakan `noindex` dengan `referrer: no-referrer`, tidak ada `localStorage`. Karena itu rute `/adopsi/lacak/[kode]` pada rencana awal diganti satu halaman `/adopsi/lacak` seperti prototipe. Foto rumah pertama dikirim bersama pengajuan (`foto_rumah`), sisanya lewat `upload-lampiran` memakai kode yang baru diterima; bila ada yang gagal, layar sukses memberi tahu dan berkas bisa ditambah dari halaman pelacakan (batas backend: 5 lampiran per pengajuan, sehingga 1 KTP + maksimal 4 foto rumah). **Isian prototipe yang belum punya kolom di backend tidak ditampilkan** agar tidak mengumpulkan data yang dibuang: status tempat tinggal, persetujuan penghuni, pekerjaan/penghasilan, sistem pemeliharaan, pengalaman, dan rencana pakan. Ketiga komitmen perawatan tetap sebagai kotak centang, ditambah persetujuan data pribadi (`persetujuan_data`, wajib di backend). Hasil pelacakan hanya memuat nama depan pemohon (backend sengaja tidak mengirim WhatsApp dan alamat) dan nomor pengajuan wajib diisi bersama kode (di backend opsional) karena tarik pengajuan membutuhkan keduanya. Tombol "demo cepat" prototipe dihapus karena memakai data palsu.

### dev-frontend-03: Artikel, Edukasi, Donasi & Pelaporan

- **Halaman:** `/artikel` (daftar + kategori + paginasi), `/artikel/[slug]` (render Markdown aman), `/donasi` (rekening/QRIS dan kanal pelaporan dari backend).
- **API:** `GET /api/artikel`, `/artikel/featured`, `/artikel/kategori`, `/artikel/{slug}`, `GET /api/info-publik`.
- **Rujukan prototipe:** `src/cms-blog-awarness/*`, `src/donation/index.html`.
- **Catatan:** strip "Artikel terbaru" dan kampanye kalung sudah ada di beranda sejak dev-frontend-01; halaman `/artikel/[slug]` yang ditautkan darinya dibangun di sini.
- **Kriteria Keberhasilan:** [x] Markdown dirender tanpa HTML mentah. [x] Metadata SEO per artikel (judul, deskripsi, gambar OG). [x] Informasi donasi dan pelaporan tampil dari data backend, bukan ditulis tetap.
- **Catatan implementasi:** `/artikel` (berita utama dari `artikel/featured`, pil kategori dengan jumlah dari `artikel/kategori`, pencarian `?q=`, paginasi; semua di URL dan dirender di server), `/artikel/[slug]` (sampul dengan lightbox, isi Markdown, tombol salin tautan, panel Jaga Satwa, rekomendasi sekategori) dan `/donasi` (rekening dengan tombol salin, QRIS, alur penyaluran, catatan sistem, lalu bagian pelaporan `#lapor`). Penyaji Markdown dibuat sendiri (`features/artikel/markdown.tsx`, tanpa dependensi baru): hanya node React sehingga tag HTML tampil sebagai teks, tautan dibatasi `http`/`https`/`mailto`/internal, gambar di dalam isi tidak dirender, dan baris baru dipertahankan agar teks polos tetap rapi. Ringkasan dari backend berupa potongan isi mentah, jadi sintaks Markdown dibersihkan di frontend (`ringkasanBersih`), juga untuk strip artikel di beranda. Berbeda dari prototipe karena backend tidak menyimpannya: penulis dan nama tim memakai teks tetap "Tim Jaga Satwa UNESA", waktu baca dihitung dari isi (200 kata/menit), galeri "Dokumentasi Terkait" dan keterangan sampul tidak ada, banner darurat "kucing hilang" tidak ada, kategori memakai lima kategori backend, dan rekening e-wallet GoPay/ShopeePay prototipe tidak ada (hanya satu rekening bank dan QRIS dari `info-publik`; bagian yang belum diisi admin menampilkan pesan, bukan nomor palsu). Slug `featured` dan `kategori` dicadangkan backend untuk endpoint daftar sehingga dijawab 404 di frontend.

### dev-frontend-04: Autentikasi & Kerangka Panel Admin

- **Halaman:** `/masuk`, `/aktivasi`, `/lupa-password`, `/reset-password`, kerangka `/admin` (sidebar, bilah atas, navigasi per peran), `/admin/akun` (profil, ubah password, sesi aktif).
- **API:** `POST /api/auth/login`, `/auth/aktivasi`, `/auth/lupa-password`, `/auth/reset-password`, `GET /api/auth/me`, `POST /api/auth/logout`, `/auth/perpanjang`, `PUT /api/auth/ubah-password`, `/auth/profil`, `GET /api/auth/sesi`, `POST /api/auth/keluar-semua-lain`.
- **Keputusan yang harus diambil di milestone ini:** tempat menyimpan token (disarankan *cookie httpOnly* lewat rute server Next.js agar kebal pencurian lewat XSS, dibanding `localStorage`), serta perpanjangan token otomatis. **Berubah setelah audit keamanan (dev-backend-21):** token admin/superadmin kini berumur **60 menit** (adopter 12 jam) dan hanya bisa diperpanjang sampai 12 jam sejak login, jadi perpanjangan harus dijadwalkan beberapa menit sebelum kedaluwarsa dan sesi yang melewati batas diarahkan login ulang.
- **Rujukan prototipe:** `components/admin-layout.js`, `src/admin/index.html`.
- **Kriteria Keberhasilan:**
  - [x] Rute `/admin/*` mengalihkan ke login bila belum masuk; 401 mengeluarkan pengguna dengan pesan jelas.
  - [x] Menu hanya menampilkan fitur sesuai peran (admin, superadmin, adopter).
  - [x] Pembatasan laju login (429) ditampilkan dengan sisa waktu tunggu.
  - [x] **Keamanan jalur staf:** tidak ada tautan ke `/masuk` atau `/admin` di halaman publik (footer sudah dicabut setelah audit; staf membuka alamatnya langsung), `/masuk` dan `/admin/*` sudah `noindex` lewat header di `next.config.ts`, dan token tidak disimpan di `localStorage`.
  - [x] **2FA TOTP opsional:** login menangani `perlu_2fa` (kolom kode 6 digit atau kode cadangan, pesan tantangan kedaluwarsa); `/admin/akun` memuat pengaturan 2FA (kode QR digambar di peramban dari `uri_otpauth`, tanpa layanan luar; kode cadangan tampil sekali dengan tombol salin/unduh; nonaktifkan butuh password dan kode). Super Admin mendapat tombol reset 2FA pada detail akun admin (M12).
- **Catatan implementasi:** token **tidak pernah menyentuh JavaScript**. Peramban hanya bicara ke rute server Next.js (`/sesi/*`); token disimpan di cookie `httpOnly` (`__Host-mn_sesi` di produksi, `mn_sesi` di dev; `Secure`, `SameSite=Lax`), dan panggilan API admin lewat proxy `/sesi/api/<jalur>` yang menambahkan header `Authorization` di server (hanya jalur `admin`, `superadmin`, `adopter`, dan `auth` untuk akun sendiri; login, aktivasi, reset, dan 2FA publik tidak bisa lewat proxy). Permintaan mengubah data diperiksa `Origin`/`Sec-Fetch-Site` sebagai lapisan CSRF kedua selain `SameSite`, dan `X-Forwarded-For` diteruskan agar pembatas laju backend melihat IP pengguna sebenarnya. Penjaga berlapis: `proxy.ts` hanya memeriksa ada-tidaknya cookie (gerbang cepat), sedangkan layout `/admin` dan `/adopter` menanyakan `GET /auth/me` ke backend pada tiap render (di-cache per permintaan) dan memeriksa peran; `/admin` dan `/admin/*` untuk peran lain diarahkan ke berandanya, dan backend tetap menjadi penentu akhir. Sesi yang sudah mati diarahkan ke `/sesi/berakhir` yang membuang cookie basi lalu ke `/masuk?alasan=berakhir` (tanpa putaran pengalihan). **Perpanjangan:** `SesiProvider` memeriksa tiap menit dan menukar token (`/auth/perpanjang`) bila sisa umur kurang dari 15 menit **dan** pengguna aktif dalam 30 menit terakhir, sehingga tab yang ditinggalkan tetap habis sendiri; permintaan perpanjangan serentak digabung agar token baru tidak dicabut oleh duplikatnya; 401 saat memperpanjang (batas 12 jam tercapai) mengeluarkan pengguna. Struktur rute: halaman publik dipindah ke grup `(publik)` (header, footer, dan bar pengumuman hanya di sana); `/masuk`, `/aktivasi-akun`, `/lupa-password`, `/reset-password` di grup `(auth)` dengan kerangka tersendiri; `/admin` dan `/adopter` tanpa kerangka publik. Tautan email backend memakai `/aktivasi-akun` (bukan `/aktivasi` seperti rencana awal), jadi itu alamat utamanya dan `/aktivasi` dialihkan ke sana; email dan token dari tautan dibaca lalu langsung dihapus dari bilah alamat dan halamannya `no-referrer`. **Dari prototipe yang tidak dibawa:** kredensial demo dan tombol login cepat (data palsu), "Ingat sesi login" (umur token ditentukan backend), dan lonceng notifikasi (menunggu M05). Berandanya Super Admin adalah `/admin/pengurus` karena backend memisahkan jalur admin dan Super Admin (peran lain mendapat 404, bukan 403, agar tak membocorkan halaman). Halaman admin yang belum dibangun (`/admin/kucing`, dst.) menampilkan "Halaman ini belum tersedia" lewat `[...belum]`, dan `/admin` serta `/adopter` baru berupa penampung sampai M05 dan fase adopter. Terverifikasi terhadap backend uji (DB sementara): login 3 peran, kolom 2FA dengan kode salah dan kode cadangan, aktivasi 2FA lengkap (QR, kunci, kode TOTP, kode cadangan), keluarkan sesi lain, 429 dengan hitung mundur, token dicabut di backend, reset dengan token palsu, laci mobile, dan `next build` produksi. **Belum diuji langsung:** perpanjangan otomatis saat umur token tinggal <15 menit (diuji hanya pada endpoint-nya), pengalihan saat batas 12 jam, serta tautan reset/aktivasi yang sungguhan dari email.

### dev-frontend-05: Dashboard Admin & Notifikasi

- **Halaman:** `/admin` (enam metrik utama, peringatan operasional termasuk jatuh tempo kesehatan, antrean adopsi terbaru), `/admin/notifikasi` (histori, kirim email, tandai WhatsApp manual, picu pengingat).
- **API:** `GET /api/admin/dashboard/stats`, `/dashboard/antrean-terbaru`, `GET /api/admin/notifikasi`, `POST /notifikasi/kirim`, `/notifikasi/pengingat`, `PUT /notifikasi/{id}/status`.
- **Rujukan prototipe:** `src/admin/dashboard.html`.
- **Kriteria Keberhasilan:** [x] Kartu dan grafik memakai data nyata. [x] Peringatan dapat diklik menuju daftar yang relevan. [x] Tautan WhatsApp manual (`wa.me`) terbentuk benar dari data notifikasi.
- **Catatan implementasi:** `/admin` dirender di server (token dibaca dari cookie sesi lewat `lib/api-admin.ts`, tidak lewat peramban) dan mengikuti susunan prototipe `dashboard.html`: banner sambutan dengan ringkasan kalimat dari data, kartu peringatan, enam kartu metrik, lalu dua kolom. Perbedaan dari prototipe karena datanya ada di backend: kartu peringatan **berasal dari `peringatan` backend** (hanya yang jumlahnya > 0, paling penting di atas, bukan dua kartu tetap) dan tiap kartu menuju daftarnya; alamat rujukan dari backend hanya dipakai bila berawalan `/admin` (selain itu dialihkan ke `/admin`). Tabel "Catatan Feeding Hari Ini" per kucing diganti **kemajuan feeding** (tuntas/terjadwal/belum, dari statistik) karena dashboard backend tidak mengirim log per kucing; log lengkapnya di halaman Feeding (M08). Daftar "Pengajuan Adopsi Terbaru" memakai `antrean-terbaru` (yang menunggu tindakan, termasuk Disetujui yang menunggu serah terima) tanpa foto kucing, karena endpoint itu tidak membawa foto. "Persebaran Wilayah Kampus" memakai data peta publik (`peta/persebaran`), dan kegagalannya tidak menjatuhkan dashboard; ditambah rincian status kucing dari statistik. Badge "100% Berkalung", "Nusantara Vet", dan watermark prototipe yang tidak punya data tidak dipakai; "Status Steril" dihitung backend secara konservatif (status "Tidak Diketahui" tidak dihitung steril). Tombol "Diperbarui HH.MM WIB" memuat ulang data tanpa pindah halaman. `/admin/notifikasi` (server-rendered, filter di URL sehingga tautan peringatan dashboard langsung jatuh ke daftar yang benar): tab status dengan jumlah per status, pil kanal, paginasi, dan per notifikasi: **Kirim Email / Coba Lagi**, **Buka WhatsApp** (tautan `wa.me` dari backend, hanya dibuka bila berawalan `https://wa.me/`, `rel=noopener`) lalu **Terkirim / Gagal** dengan catatan opsional, dan lihat isi pesan. Di atasnya **Kirim Semua Email Tertunda** dan **Picu Pengingat Pasca-Adopsi** (hasilnya ditampilkan apa adanya dari backend). **Lonceng notifikasi** (yang ditunda dari M04) di bilah atas hanya untuk admin: lencana = notifikasi Menunggu + Gagal, disegarkan tiap 2 menit selagi tab terlihat dan tiap pindah halaman. Super Admin tidak punya akses ke dashboard/notifikasi (backend `role:admin`), jadi halaman ini mengalihkannya ke `/admin/pengurus`. Terverifikasi terhadap backend uji (DB sementara, mailer `array`): angka dashboard cocok dengan data, kirim email satu per satu dan massal, tandai WhatsApp, "Coba Lagi" belum diuji pada galat nyata (email gagal contoh ditanam di DB), pengingat (tidak ada yang jatuh tempo pada data uji sehingga hanya jalur "tidak ada pengingat baru" yang teruji), peran, mobile, dan `next build`. **Belum teruji:** pembuatan pengingat sungguhan (butuh data pasca-adopsi yang jatuh tempo) dan feeding/reminder pada dashboard dengan data berisi (data uji tidak punya jadwal feeding).

### dev-frontend-06: Manajemen Data Kucing

- **Halaman:** `/admin/kucing` (daftar + filter), `/admin/kucing/baru`, `/admin/kucing/[id]` (ubah data, galeri foto: unggah, jadikan utama, hapus; riwayat status; penandaan Almarhum/Hilang/Terdata; penandaan massal).
- **API:** `GET/POST/PUT/DELETE /api/admin/kucing`, `POST /admin/kucing/{id}/foto`, `PUT .../foto/{foto}/utama`, `DELETE .../foto/{foto}`, `POST /admin/kucing/{id}/tandai-status`, `/kucing/tandai-massal`, `GET /admin/kucing/{id}/riwayat-status`.
- **Rujukan prototipe:** `src/admin/cats.html`.
- **Kriteria Keberhasilan:** [x] Unggah foto dengan pratinjau dan batas ukuran. [x] Penandaan status meminta tanggal dan alasan, mengikuti aturan transisi backend. [x] Penandaan massal menampilkan hasil per kucing (`diubah`/`dilewati` beserta alasannya).
- **Catatan implementasi:** `/admin/kucing` (server, filter di URL): empat ringkasan (kucing di kampus, siap diadopsi, % steril dari statistik dashboard, jumlah kampus), pencarian dengan jeda ketik, filter kampus/status/gender/steril, tampilan tabel atau kartu (`?tampilan=kartu`), paginasi 20 per halaman, dan kotak centang untuk **penandaan massal** (hanya Almarhum/Hilang, sesuai backend; hasil per kucing ditampilkan, termasuk yang dilewati beserta alasannya). `/admin/kucing/baru`: formulir dengan kampus yang menyaring lokasi, kode kosong = dibuat otomatis oleh backend, foto dipilih dengan pratinjau, penanda foto utama, dan pemeriksaan format JPG/PNG/WebP serta 5 MB dan maksimal 10 foto sebelum dikirim. `/admin/kucing/[id]`: ubah data, galeri (unggah, jadikan utama, hapus dengan konfirmasi), **Tandai Status** (tujuan hanya transisi yang sah menurut backend, tanggal kejadian wajib, alasan wajib saat mengoreksi Almarhum), riwayat status, dan hapus permanen (backend menolak 409 bila sudah punya riwayat; pesannya ditampilkan). Menaikkan status ke Tersedia memunculkan konfirmasi "sehat dan siap diadopsi" (BR-14), dan syarat steril ditegakkan backend. Perbedaan dari prototipe karena datanya tidak ada di backend: kolom "Warna Kalung", "Kode Tag" dan "Vaksin" tidak ada (kode kucing sudah mewakili tag; riwayat vaksin ada di rekam medis, M08), usia diisi lewat perkiraan tanggal lahir (bukan teks bebas), tautan foto lewat URL tidak ada (hanya unggah berkas), dan modal detail digantikan halaman kucing. **Ekspor CSV** tidak dibuat di sini karena sudah dijadwalkan di M11. Foto diunggah satu per satu dengan `client_uuid` agar pengiriman ulang tidak membuat foto ganda; bila sebagian foto gagal saat menambah kucing, data tetap tersimpan dan halaman kucing ditawarkan untuk mengunggah ulang. **Temuan backend:** zona waktu aplikasi UTC membuat "hari ini" menurut WIB ditolak sebagai tanggal masa depan antara 00.00 dan 07.00 WIB (tanggal kejadian dan perkiraan tanggal lahir); diperbaiki dan diuji di commit backend tersendiri. Terverifikasi terhadap backend uji (DB sementara): tambah kucing dengan foto dan foto utama pilihan, penolakan foto terlalu besar/format salah/dimensi kecil, jadikan utama, hapus foto, aturan Tersedia (steril + konfirmasi), Tandai Status Hilang/Almarhum/koreksi tanpa dan dengan alasan, riwayat, penandaan massal dengan kucing yang dilewati, hapus kucing tanpa riwayat dan penolakan pada kucing berpengajuan, filter dan input URL tidak sah, mobile tanpa luapan, `tsc` dan `next build`. **Belum teruji:** penandaan massal dengan banyak baris dan campuran Hilang/Almarhum pada data sungguhan lebih dari satu halaman, serta unggahan melalui jaringan yang putus-nyambung.

### dev-frontend-07: Antrean Adopsi Admin

- **Halaman:** `/admin/adopsi` (antrean + filter status + pencarian), `/admin/adopsi/[id]` (data pemohon, lampiran, screening, ubah status, catatan internal dan kunjungan rumah, serah terima, kirim ulang aktivasi, BAST yang dapat dicetak).
- **API:** `GET /api/admin/adopsi`, `GET/PUT .../adopsi/{id}`, `.../lampiran/{id}`, `PUT .../status`, `POST .../screening`, `GET/POST/DELETE .../catatan`, `POST .../serah-terima`, `POST .../kirim-ulang-aktivasi`, `GET /admin/serah-terima/{id}`, `.../bast`, `.../berkas/{jenis}`.
- **Rujukan prototipe:** `src/admin/adoptions.html`.
- **Kriteria Keberhasilan:** [x] Tombol perubahan status hanya menampilkan transisi yang sah. [x] Lampiran (KTP) diunduh lewat permintaan berotorisasi, bukan tautan publik. [x] BAST tercetak rapi (CSS cetak). [x] Pengajuan yang datanya sudah dihapus ditandai jelas dan tidak dapat diberi catatan.
- **Catatan implementasi:** antrean (`/admin/adopsi`) dirender di server dengan filter di URL (status, pencarian dengan debounce, urutan, halaman); empat kartu ringkasan dan jumlah di tab status berasal dari `meta.jumlah_per_status` dan tidak ikut berubah saat pencarian dipakai. Detail (`/admin/adopsi/[id]`) memuat pemohon, keputusan, lampiran, evaluasi, serah terima, catatan, dan riwayat pesan. Tombol status mengikuti `PengajuanAdopsi::TRANSISI` (Mulai Pemeriksaan, Setujui, Kembalikan ke Pemeriksaan, Tolak) dengan konfirmasi; Setujui nonaktif bila hasil belum diisi atau Tidak Lolos, sesuai aturan backend. Hasil pemeriksaan hanya dapat diubah saat status Sedang Diperiksa (aturan backend), setelah itu tampil terkunci. KTP, foto rumah, berkas serah terima, dan BAST tidak punya URL publik: diambil lewat proxy ber-cookie sebagai blob lalu dibuka di tab baru (gambar), diunduh (PDF), atau dicetak (BAST; dialog cetak dibuka otomatis, tata letak A4 dari CSS cetak backend). Pengajuan yang datanya sudah dianonimkan menampilkan penanda dan formulir catatan diganti penjelasan. Setelah serah terima dicatat, ringkasan efek (status kucing, akun adopter, pengajuan lain yang ditolak otomatis) ditahan sampai admin menutupnya. **Tidak ditampilkan karena tidak ada di backend:** kolom hunian dan ekonomi, Ekspor CSV, dan jadwal antar dari prototipe; foto rumah tampil sebagai berkas yang dibuka satu per satu, bukan galeri. **Belum diverifikasi:** cetak BAST ke printer/PDF sungguhan dan perilaku popup tab baru di peramban selain Chromium (hanya dicek sampai blob terbentuk), kirim ulang aktivasi hanya dicek sampai pesan sukses, alur Tolak, urutan terbaru, dan paginasi lebih dari satu halaman.

### dev-frontend-08: Feeding & Kesehatan Operasional

- **Halaman:** `/admin/feeding` (papan harian per lokasi, rekap mingguan/bulanan per lokasi dan per petugas), `/admin/kesehatan` (daftar jatuh tempo vaksin/obat, catat tindakan).
- **API:** `GET/POST/PUT/DELETE /api/admin/feeding`, `/feeding/batch`, `/feeding/rekap`, `GET /admin/kesehatan/jatuh-tempo`, `/kucing/{id}/kesehatan`, `POST /kesehatan/batch`.
- **Rujukan prototipe:** `src/admin/feeding.html`, `health.html`.
- **Kriteria Keberhasilan:** [x] Mencatat feeding semua titik dalam satu layar dengan sedikit ketukan (dioptimalkan untuk ponsel). [x] Tindakan jatuh tempo diurut dari yang paling terlambat dan berwarna menurut status.
- **Catatan implementasi:** `/admin/feeding` punya tiga tampilan di URL (`tampil=harian|matriks|rekap`). **Papan harian**: seluruh lokasi dikelompokkan per kampus dalam satu layar, satu ketukan per kucing (tombol 40px), tombol "Tuntaskan lokasi ini" dan "Tandai Semua Tuntas" memakai satu permintaan `feeding/batch`; mengetuk status yang aktif menghapus catatan. **Matriks bulanan**: baris tanggal, kolom kucing per lokasi seperti spreadsheet prototipe, lokasi sebagai tab di bawah. **Rekap**: mingguan/bulanan, per hari, per lokasi, per petugas. Pilihan status mengikuti aturan backend (Terjadwal hanya hari ini dan setelahnya, Tuntas/Belum hari ini dan sebelumnya); layar baru berubah setelah backend menyimpan, dan galat per baris ditampilkan. Setiap pengiriman membawa `client_uuid` agar percobaan ulang tidak menggandakan catatan. `/admin/kesehatan`: pengingat jatuh tempo (jendela 7 sampai 90 hari) berwarna menurut status (terlambat, hari ini, segera) dan urut dari yang paling terlambat; formulir catat tindakan untuk satu kucing atau banyak kucing sekaligus (batch, hasil per kucing, yang ditolak tidak membatalkan yang lain); tombol "Catat" di tiap baris mengisi formulir; riwayat per kucing (`?kucing=ID`) dengan hapus. **Tidak dibuat karena tidak ada di backend atau di luar M08:** tabel lintas-kucing semua rekam medis, kolom klinik/dokter dan status pemulihan dari prototipe (klinik cukup ditulis di catatan), Ekspor CSV dan Catat PIC Shift (ekspor ada di M11), ubah catatan kesehatan dan ubah catatan feeding selain status. **Belum diverifikasi:** unggah tindakan Sterilisasi (menyinkronkan status steril kucing), papan dengan ratusan kucing, perilaku di jaringan putus-sambung, dan mode offline PWA (`sync/pull`) tidak dikerjakan.

### dev-frontend-09: Pemantauan Pasca-Adopsi & Laporan Adopter

- **Halaman:** `/admin/pemantauan` (kucing yang diadopsi, riwayat kondisi), `/admin/laporan-adopter` (kotak masuk: catat atau tolak).
- **API:** `GET/POST/PUT/DELETE /api/admin/pasca-adopsi`, `GET .../{idSerahTerima}/riwayat`, `GET /admin/laporan-adopter`, `POST .../{id}/catat`, `.../tolak`.
- **Rujukan prototipe:** `src/admin/monitoring.html`.
- **Kriteria Keberhasilan:** [x] Admin yang mencatat kondisi (BR-13), bukan adopter. [x] Laporan masuk dapat dicatat atau ditolak dengan alasan.
- **Catatan implementasi:** Alamat memakai `/admin/pasca-adopsi` (sesuai menu prototipe dan tautan dasbor `?status=terlambat`), bukan `/admin/pemantauan`; kotak masuk di `/admin/laporan-adopter`, dan menu Monitoring tetap menyala di halaman itu. Kedua halaman berbagi tab "Pemantauan | Laporan Adopter" dengan lencana jumlah laporan yang menunggu. **Pemantauan:** empat kartu hitungan (aktif, terlambat, masa selesai, berakhir), filter status/kondisi/pencarian/urutan di URL dengan paginasi, tabel paling mendesak di atas (terlambat dulu, makin lama makin atas), kolom kabar terakhir dengan lencana kondisi, jadwal kabar berikutnya, tombol WhatsApp adopter (wa.me). Modal "Catat Follow-Up" (dari baris atau tombol "Catat Follow-Up Baru" dengan pencarian adopsi) memakai aturan backend: tanggal tidak boleh masa depan atau sebelum serah terima, kondisi selain Sehat wajib dicatat, pesan galat backend tampil di bawah isian. Adopsi yang berakhir (Meninggal) tidak bisa dicatat lagi; ada peringatan sebelum memilih Meninggal. Riwayat per adopsi (`?riwayat=ID`) bisa mengubah dan menghapus catatan untuk mengoreksi salah catat. **Laporan adopter:** tab Menunggu (bawaan), Dicatat, Ditolak, Semua; "Catat sebagai pembaruan" dengan catatan admin opsional, "Tolak" dengan alasan wajib minimal 5 karakter yang terlihat oleh adopter; aturan bisnis dari backend (mis. pemantauan sudah berakhir) ditampilkan apa adanya. **Tidak dibuat karena tidak ada di backend:** kolom "Tahapan Monitoring" (Minggu ke-1 dst.) dan status adaptasi tiga tingkat dari prototipe diganti lima kondisi backend; kartu "Respon WhatsApp 100%" dan "Jadwal cek minggu ini" tidak punya sumber data. **Belum diverifikasi:** sisi adopter yang mengirim laporan (M adopter), pengingat otomatis ke adopter yang terlambat (modul notifikasi M05 memakainya), dan tampilan dengan puluhan adopsi per halaman.

### dev-frontend-10: CMS Artikel Admin

- **Halaman:** `/admin/artikel` (daftar + status), editor (judul, isi Markdown dengan pratinjau, kategori, thumbnail, terbitkan/arsipkan).
- **API:** `GET/POST/PUT/DELETE /api/admin/artikel`, `POST/DELETE .../artikel/{id}/thumbnail`.
- **Rujukan prototipe:** `src/admin/cms.html`.
- **Kriteria Keberhasilan:** [ ] Pratinjau Markdown sama dengan tampilan publik. [ ] Thumbnail dengan pratinjau dan batas ukuran.

### dev-frontend-11: Laporan, Ekspor & Impor

- **Halaman:** `/admin/laporan` (pilih bulan, ringkasan, grafik tren 2 s/d 24 bulan, tombol cetak), unduh CSV (kucing, feeding, kesehatan, adopsi), impor feeding dari CSV (simulasi dulu, lalu impor, hasil per baris).
- **API:** `GET /api/admin/laporan/bulanan`, `/laporan/tren`, `/ekspor/{jenis}`, `POST /admin/impor/feeding`.
- **Kriteria Keberhasilan:** [ ] Laporan dapat dicetak untuk pihak kampus. [ ] Impor menampilkan tabel hasil dengan nomor baris dan alasan penolakan; tombol impor sungguhan baru aktif setelah simulasi. [ ] Ekspor adopsi diberi peringatan memuat data pribadi.

### dev-frontend-12: Super Admin

- **Halaman:** `/superadmin/akun` (undang pengurus, nonaktifkan, atur ulang kredensial), `/superadmin/audit` (log aktivitas dengan filter).
- **API:** `GET/POST /api/superadmin/users`, `GET/PUT .../users/{id}`, `PUT .../users/{id}/status`, `POST .../users/{id}/reset-password`, `GET .../hak-akses`, `GET .../audit-logs` (+ `/audit-logs/opsi` untuk isi filter).
- **Rujukan prototipe:** `src/admin/superadmin.html`, `audit.html`.
- **Kriteria Keberhasilan:** [ ] Hanya terlihat dan terbuka untuk peran superadmin. [ ] Audit log dapat difilter dan dipaginasi; tautan aktivasi tidak tertampil kepada admin biasa.

### dev-frontend-13: Portal Adopter

- **Halaman:** `/adopter` (kucing saya, riwayat laporan), formulir kirim laporan kondisi.
- **API:** `GET /api/adopter/kucing-saya`, `POST /adopter/kucing-saya/{serahTerima}/laporan`.
- **Kriteria Keberhasilan:** [ ] Adopter hanya melihat kucingnya sendiri. [ ] Status laporan (menunggu, dicatat, ditolak + alasan) terlihat jelas.

### dev-frontend-14: PWA Offline untuk Petugas Lapangan

- **Tujuan:** petugas tetap bisa mencatat feeding dan kesehatan di area tanpa sinyal.
- **Isi:** manifes dan ikon (pasang ke layar utama), service worker (cache cangkang aplikasi + data publik dengan ETag), penyimpanan lokal (IndexedDB) untuk data kucing/lokasi/feeding terakhir, antrean tulis dengan `client_uuid` (aman dikirim ulang), tarik perubahan lewat `sync/pull` dengan kursor, indikator daring/luring dan jumlah antrean, penanganan konflik dan token yang diputar ulang.
- **API:** `GET /api/admin/sync/pull`, `POST /admin/feeding/batch`, `POST /admin/kesehatan/batch`, `POST /auth/perpanjang`.
- **Kriteria Keberhasilan:** [ ] Aplikasi terbuka dan catatan dapat dibuat dalam mode pesawat. [ ] Antrean terkirim otomatis saat sinyal kembali, tanpa data ganda meski dikirim berkali-kali. [ ] Pengguna selalu tahu mana data yang belum tersinkron.

### dev-frontend-15: Penyempurnaan & Rilis

- **Isi:** audit aksesibilitas (kontras, fokus papan ketik, label), SEO dan metadata, halaman 404/500 yang ramah, performa (gambar, pemuatan malas, ukuran bundel), uji alur utama (katalog → ajukan → lacak; login → proses adopsi), konfigurasi produksi (`BACKEND_URL`, domain, CORS backend dibatasi ke domain frontend), dan deploy.
- **Kriteria Keberhasilan:** [ ] Skor Lighthouse mobile ≥ 90 untuk halaman publik utama. [ ] Seluruh alur utama lolos uji manual di ponsel nyata. [ ] Dokumentasi menjalankan dan men-deploy diperbarui di README.

---

## 📌 Catatan

- Perubahan kontrak API dicatat di [ROADMAP-BACKEND.md](ROADMAP-BACKEND.md) dan koleksi Postman; bila frontend membutuhkan field tambahan, tambahkan di backend lebih dulu (aditif, dengan tes), baru dipakai di frontend.
- Hal backend yang masih tertunda dan berkaitan dengan frontend: pembatasan CORS ke `FRONTEND_URL` (tidak dibutuhkan selama proksi `/api` dipakai), dan dokumen backend `.docx` untuk modul 03–20.
