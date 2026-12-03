/** Usia dalam bulan → "4 bulan", "1 tahun 3 bulan". */
export function formatUsia(bulan: number | null | undefined): string | null {
  if (bulan === null || bulan === undefined) return null;
  if (bulan < 12) return `${bulan} bulan`;
  const tahun = Math.floor(bulan / 12);
  const sisa = bulan % 12;
  return sisa ? `${tahun} tahun ${sisa} bulan` : `${tahun} tahun`;
}

export const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);
