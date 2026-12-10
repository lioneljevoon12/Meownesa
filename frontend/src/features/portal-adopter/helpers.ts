import { tanggalPanjang } from '@/lib/format';
import type { StatusLaporan } from '@/features/laporan-adopter/types';
import type { Kondisi, StatusPemantauan } from '@/features/pasca-adopsi/types';
import { MAKS_MENUNGGU, type AdopsiSaya } from './types';

/** Nama status laporan untuk adopter (kata yang sama dengan kotak masuk admin). */
export const NAMA_STATUS_LAPORAN: Record<StatusLaporan, string> = { MENUNGGU: 'Menunggu', DICATAT: 'Dicatat', DITOLAK: 'Ditolak' };

export const KELAS_STATUS_LAPORAN: Record<StatusLaporan, string> = {
  MENUNGGU: 'border-sun/40 bg-sun-light text-ink',
  DICATAT: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  DITOLAK: 'border-coral/30 bg-coral-light text-coral',
};

/** Satu kalimat yang menjelaskan arti status itu bagi adopter. */
export const ARTI_STATUS_LAPORAN: Record<StatusLaporan, string> = {
  MENUNGGU: 'Belum ditinjau pengurus.',
  DICATAT: 'Sudah masuk riwayat pemantauan resmi.',
  DITOLAK: 'Tidak dimasukkan ke riwayat.',
};

/** Pilihan kondisi di formulir, dengan penjelasan singkat. */
export const PILIHAN_KONDISI: { nilai: Kondisi; judul: string; ket: string }[] = [
  { nilai: 'Sehat', judul: 'Sehat', ket: 'Makan, minum, dan bermain seperti biasa.' },
  { nilai: 'Perawatan', judul: 'Dalam perawatan', ket: 'Sedang berobat, pemulihan, atau perlu perhatian.' },
  { nilai: 'Sakit', judul: 'Sakit', ket: 'Menunjukkan gejala sakit.' },
  { nilai: 'Hilang', judul: 'Hilang', ket: 'Kucing tidak ditemukan di rumah.' },
  { nilai: 'Meninggal', judul: 'Meninggal', ket: 'Kucing sudah tiada. Mengakhiri pemantauan bila dicatat.' },
];

export interface InfoPemantauan {
  judul: string;
  kelas: string;
  keterangan: string;
}

/** Status pemantauan dalam bahasa adopter, dengan tanggal yang relevan. */
export function infoPemantauan(a: AdopsiSaya): InfoPemantauan {
  const p = a.pemantauan;
  const status: StatusPemantauan | null = p.status;
  const tempo = p.jatuh_tempo ? tanggalPanjang(p.jatuh_tempo) : null;

  switch (status) {
    case 'aktif':
      return { judul: 'Pemantauan berjalan', kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700', keterangan: tempo ? `Mohon kabari kondisi kucing paling lambat ${tempo}.` : 'Mohon kabari kondisi kucing secara berkala.' };
    case 'terlambat':
      return { judul: 'Kabar Anda ditunggu', kelas: 'border-coral/30 bg-coral-light text-coral', keterangan: `Jadwal kabar${tempo ? ` ${tempo}` : ''} terlewat ${p.terlambat_hari} hari. Kirim kabar sekarang agar pengurus tahu kondisinya.` };
    case 'selesai':
      return { judul: 'Masa pemantauan selesai', kelas: 'border-line bg-cream text-ink-light', keterangan: `Masa pemantauan berakhir${p.masa_pemantauan_sampai ? ` pada ${tanggalPanjang(p.masa_pemantauan_sampai)}` : ''}. Anda tetap boleh mengabari kami kapan saja.` };
    case 'berakhir':
      return { judul: 'Pemantauan berakhir', kelas: 'border-ink/20 bg-ink/10 text-ink', keterangan: 'Kucing ini tercatat telah meninggal, jadi laporan baru tidak diterima. Terima kasih sudah merawatnya.' };
    default:
      return { judul: 'Belum ada jadwal', kelas: 'border-line bg-cream text-ink-light', keterangan: 'Jadwal pemantauan belum tersedia.' };
  }
}

/** Alasan laporan baru belum bisa dikirim untuk adopsi ini; null bila boleh. */
export function alasanTidakBisaLapor(a: AdopsiSaya): string | null {
  if (a.pemantauan.status === 'berakhir') return 'Pemantauan sudah berakhir, laporan baru tidak diterima.';
  if (a.laporan_menunggu >= MAKS_MENUNGGU) return `Masih ada ${MAKS_MENUNGGU} laporan yang belum ditinjau pengurus. Tunggu sampai ditinjau sebelum mengirim yang baru.`;
  return null;
}
