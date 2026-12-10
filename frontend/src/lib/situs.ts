/** Alamat publik situs ini (tanpa garis miring akhir). Wajib diisi di produksi: dipakai untuk tautan kanonik, Open Graph, dan sitemap. */
export const URL_SITUS = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export const NAMA_SITUS = 'MeowNesa × Jaga Satwa UNESA';
export const DESKRIPSI_SITUS = 'Platform informasi populasi kucing dan adopsi kucing di Universitas Negeri Surabaya bersama komunitas Jaga Satwa UNESA.';
