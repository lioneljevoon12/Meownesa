import { formatUsia } from '@/lib/format';
import type { Kucing } from './types';

export const simbolGender = (k: Pick<Kucing, 'jenis_kelamin'>) =>
  k.jenis_kelamin === 'Betina' ? '♀ Betina' : k.jenis_kelamin === 'Jantan' ? '♂ Jantan' : null;

/** "± 2 tahun" dari perkiraan usia dalam bulan, atau kelompok usia bila bulan kosong. */
export function labelUsia(k: Pick<Kucing, 'perkiraan_usia_bulan' | 'kelompok_usia'>) {
  const usia = formatUsia(k.perkiraan_usia_bulan);
  return usia ? `± ${usia}` : k.kelompok_usia;
}

/** "Kampus Ketintang (FISIPOL)" */
export const labelLokasi = (k: Pick<Kucing, 'lokasi'>) =>
  k.lokasi ? `${k.lokasi.nama_kampus} (${k.lokasi.nama_lokasi})` : null;

export const labelSteril = (k: Pick<Kucing, 'status_steril'>) =>
  k.status_steril === 'Sudah' ? 'Sudah Steril' : k.status_steril === 'Belum' ? 'Belum Steril' : null;

export const siapAdopsi = (k: Pick<Kucing, 'status_kucing'>) => k.status_kucing === 'Tersedia';
