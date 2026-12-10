/** Aksi Super Admin dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { get, post, put } from '@/lib/api';
import type { AkunDenganUndangan, DetailAkun, UserAkun } from './types';

export const ambilAkun = (id: number) => get<DetailAkun>(`superadmin/users/${id}`, undefined, { sesi: true }).then((r) => r.data);

export const buatAdmin = (d: { nama: string; email: string }) =>
  post<AkunDenganUndangan>('superadmin/users', d, { sesi: true }).then((r) => ({ akun: r.data, pesan: r.message }));

export const ubahAkun = (id: number, d: { nama: string; email: string }) =>
  put<AkunDenganUndangan>(`superadmin/users/${id}`, d, { sesi: true }).then((r) => ({ akun: r.data, pesan: r.message }));

export const ubahStatusAkun = (id: number, status: 'aktif' | 'nonaktif') =>
  put<UserAkun>(`superadmin/users/${id}/status`, { status }, { sesi: true }).then((r) => ({ akun: r.data, pesan: r.message }));

export const resetPasswordAkun = (id: number) =>
  post<AkunDenganUndangan>(`superadmin/users/${id}/reset-password`, undefined, { sesi: true }).then((r) => ({ akun: r.data, pesan: r.message }));

export const reset2faAkun = (id: number) =>
  post<UserAkun>(`superadmin/users/${id}/reset-2fa`, undefined, { sesi: true }).then((r) => ({ akun: r.data, pesan: r.message }));
