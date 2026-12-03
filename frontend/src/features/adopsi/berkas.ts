/** Aturan berkas yang sama dengan backend (LampiranService): JPG, PNG, WebP, atau PDF, maksimal 5 MB. */
export const MAKS_BYTE = 5 * 1024 * 1024;
export const TIPE_BOLEH = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
export const ACCEPT_GAMBAR_PDF = 'image/jpeg,image/png,image/webp,application/pdf';
export const ACCEPT_GAMBAR = 'image/jpeg,image/png,image/webp';

/** Backend membatasi 5 lampiran per pengajuan: 1 KTP + sampai 4 foto rumah. */
export const MAKS_FOTO_RUMAH = 4;
export const MIN_FOTO_RUMAH = 2;

export function ukuranBerkas(byte: number): string {
  return byte >= 1024 * 1024 ? `${(byte / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(byte / 1024))} KB`;
}

/** Pesan galat untuk satu berkas, atau null bila boleh diunggah. */
export function periksaBerkas(file: File, bolehPdf = true): string | null {
  const tipe = bolehPdf ? TIPE_BOLEH : TIPE_BOLEH.filter((t) => t !== 'application/pdf');
  if (!tipe.includes(file.type)) return bolehPdf ? 'Format harus JPG, PNG, WebP, atau PDF.' : 'Format harus JPG, PNG, atau WebP.';
  if (file.size > MAKS_BYTE) return `Ukuran ${ukuranBerkas(file.size)} melebihi batas 5 MB.`;
  if (file.size === 0) return 'Berkas kosong.';
  return null;
}
