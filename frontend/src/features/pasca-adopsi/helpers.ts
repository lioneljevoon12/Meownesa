import type { Kondisi, StatusPemantauan } from './types';

export const NAMA_PEMANTAUAN: Record<StatusPemantauan, string> = {
  aktif: 'Aktif',
  terlambat: 'Terlambat',
  selesai: 'Masa Pemantauan Selesai',
  berakhir: 'Berakhir',
};

export const KELAS_PEMANTAUAN: Record<StatusPemantauan, string> = {
  aktif: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  terlambat: 'border-coral/30 bg-coral-light text-coral',
  selesai: 'border-line bg-cream text-ink-light',
  berakhir: 'border-ink/20 bg-ink/10 text-ink',
};

export const KELAS_KONDISI: Record<Kondisi, string> = {
  Sehat: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Perawatan: 'border-sun/40 bg-sun-light text-ink',
  Sakit: 'border-coral/30 bg-coral-light text-coral',
  Hilang: 'border-coral/30 bg-coral-light text-coral',
  Meninggal: 'border-ink/20 bg-ink/10 text-ink',
};

/** Petunjuk di formulir: kondisi selain Sehat wajib dijelaskan (aturan backend). */
export const wajibCatatan = (kondisi: Kondisi) => kondisi !== 'Sehat';
