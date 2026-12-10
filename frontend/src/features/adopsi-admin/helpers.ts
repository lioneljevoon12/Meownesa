/** "0812-3456-7890" → "6281234567890" untuk tautan wa.me; null bila bukan nomor yang masuk akal. */
export function nomorInternasional(nomor: string | null | undefined): string | null {
  if (!nomor) return null;
  let d = nomor.replace(/[^\d+]/g, '').replace(/^\+/, '');
  if (d.startsWith('0')) d = `62${d.slice(1)}`;
  else if (d.startsWith('8')) d = `62${d}`;
  return /^62\d{8,13}$/.test(d) ? d : null;
}

export const tautanWhatsApp = (nomor: string | null | undefined) => {
  const n = nomorInternasional(nomor);
  return n ? `https://wa.me/${n}` : null;
};

export const NAMA_STATUS: Record<string, string> = {
  MENUNGGU: 'Menunggu Pemeriksaan',
  SCREENING: 'Sedang Diperiksa',
  DISETUJUI: 'Disetujui',
  DITOLAK: 'Ditolak',
  SELESAI: 'Serah Terima Selesai',
  DIBATALKAN: 'Dibatalkan Pemohon',
};
