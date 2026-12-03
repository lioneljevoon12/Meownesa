/** Validasi sisi klien yang mencerminkan AjukanAdopsiRequest di backend. Backend tetap sumber kebenaran. */

/** 0812-3456-7890 / +62 812 3456 7890 -> 6281234567890 (sama dengan normalisasiWhatsapp di backend). */
export function normalisasiWhatsapp(nomor: string): string {
  const angka = nomor.replace(/[^0-9]/g, '');
  if (angka.startsWith('62')) return angka;
  if (angka.startsWith('0')) return `62${angka.slice(1)}`;
  if (angka.startsWith('8')) return `62${angka}`;
  return angka;
}

export interface IsianPengajuan {
  nama: string;
  whatsapp: string;
  email: string;
  alamat: string;
}

export function periksaIsian(i: IsianPengajuan): Record<string, string> {
  const e: Record<string, string> = {};
  const nama = i.nama.trim().replace(/\s+/g, ' ');
  if (!nama) e.nama_pemohon = 'Nama wajib diisi.';
  else if (nama.length < 3) e.nama_pemohon = 'Nama minimal 3 karakter.';
  else if (nama.length > 100) e.nama_pemohon = 'Nama maksimal 100 karakter.';
  else if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(nama)) e.nama_pemohon = 'Nama hanya boleh berisi huruf, spasi, titik, apostrof, dan tanda hubung.';

  if (!i.whatsapp.trim()) e.nomor_whatsapp = 'Nomor WhatsApp wajib diisi.';
  else if (!/^628[1-9][0-9]{7,11}$/.test(normalisasiWhatsapp(i.whatsapp))) e.nomor_whatsapp = 'Nomor WhatsApp tidak valid. Contoh: 081234567890 atau +6281234567890.';

  const email = i.email.trim();
  if (!email) e.email = 'Email wajib diisi.';
  else if (email.length > 150) e.email = 'Email maksimal 150 karakter.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'Format email tidak valid.';

  const alamat = i.alamat.trim();
  if (!alamat) e.alamat = 'Alamat wajib diisi.';
  else if (alamat.length < 10) e.alamat = 'Alamat minimal 10 karakter.';
  else if (alamat.length > 500) e.alamat = 'Alamat maksimal 500 karakter.';

  return e;
}
