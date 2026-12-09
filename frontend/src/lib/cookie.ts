/** Nama cookie sesi. Awalan __Host- (hanya produksi/HTTPS) mengikat cookie ke host ini: tanpa Domain, Path=/, wajib Secure. */
export const NAMA_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-mn_sesi' : 'mn_sesi';
