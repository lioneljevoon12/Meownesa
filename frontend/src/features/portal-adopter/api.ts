import { dataAdmin } from '@/lib/api-admin';
import type { AdopsiSaya, DetailAdopsi } from './types';

/**
 * Kucing milik akun yang login, masing-masing lengkap dengan riwayat dan laporannya.
 * (`dataAdmin` hanya membawa token dari cookie sesi; backend yang membatasi ke adopsi milik pemilik token.)
 */
export async function adopsiSaya(): Promise<DetailAdopsi[]> {
  const daftar = (await dataAdmin<AdopsiSaya[]>('adopter/kucing-saya')).data;
  return Promise.all(daftar.map(async (a) => (await dataAdmin<DetailAdopsi>(`adopter/kucing-saya/${a.id_serah_terima}`)).data));
}
