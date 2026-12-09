import { dataAdmin } from '@/lib/api-admin';
import type { AntreanAdopsi, StatistikDashboard } from './types';

export const statistikDashboard = () => dataAdmin<StatistikDashboard>('admin/dashboard/stats').then((r) => r.data);
export const antreanTerbaru = (limit = 5) => dataAdmin<AntreanAdopsi[]>('admin/dashboard/antrean-terbaru', { limit }).then((r) => r.data);

/**
 * Alamat dari backend hanya dipakai bila berada di bawah /admin (dan bukan alamat luar atau protokol lain), supaya
 * tautan peringatan tidak bisa mengarah ke tempat lain.
 */
export function tautanRujukan(rujukan: string): string {
  const jalur = `/${rujukan.replace(/^\/+/, '')}`;
  return /^\/admin(\/|\?|$)/.test(jalur) && !jalur.includes('//') && !jalur.includes(String.fromCharCode(92)) ? jalur : '/admin';
}
