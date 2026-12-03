/** Usia dalam bulan → "4 bulan", "1 tahun 3 bulan". */
export function formatUsia(bulan: number | null | undefined): string | null {
  if (bulan === null || bulan === undefined) return null;
  if (bulan < 12) return `${bulan} bulan`;
  const tahun = Math.floor(bulan / 12);
  const sisa = bulan % 12;
  return sisa ? `${tahun} tahun ${sisa} bulan` : `${tahun} tahun`;
}

export const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);

/** "2026-12-17" (tanggal WIB) atau ISO 8601 lengkap → "17 Desember 2026" menurut WIB. */
export function tanggalPanjang(iso: string): string {
  const d = new Date(iso.length > 10 ? iso : `${iso}T00:00:00+07:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(d);
}
