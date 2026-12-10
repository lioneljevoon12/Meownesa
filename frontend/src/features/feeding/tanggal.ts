/** Tanggal murni (YYYY-MM-DD) tanpa zona waktu: aman dipakai komponen klien maupun server. */
export const hariIniWib = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

export const tanggalSah = (s: string | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;
export const bulanSah = (s: string | undefined): s is string => !!s && /^\d{4}-(0[1-9]|1[0-2])$/.test(s);

export function geserHari(tanggal: string, n: number): string {
  const d = new Date(`${tanggal}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function geserBulan(bulan: string, n: number): string {
  const [y, m] = bulan.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

export function hariDalamBulan(bulan: string): string[] {
  const [y, m] = bulan.split('-').map(Number);
  const jumlah = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: jumlah }, (_, i) => `${bulan}-${String(i + 1).padStart(2, '0')}`);
}

export const namaBulan = (bulan: string) => new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${bulan}-01T00:00:00Z`));
export const namaHari = (tanggal: string) => new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${tanggal}T00:00:00Z`));
export const hariSingkat = (tanggal: string) => new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${tanggal}T00:00:00Z`));

/**
 * Status yang boleh dipilih untuk suatu tanggal (aturan backend): Terjadwal hanya untuk hari ini atau setelahnya,
 * Tuntas dan Belum hanya untuk hari ini atau sebelumnya.
 */
export function statusBolehUntuk(tanggal: string, hariIni: string): readonly ('Tuntas' | 'Belum' | 'Terjadwal')[] {
  if (tanggal > hariIni) return ['Terjadwal'];
  if (tanggal === hariIni) return ['Tuntas', 'Belum', 'Terjadwal'];
  return ['Tuntas', 'Belum'];
}
