/**
 * Panggilan sesi dari peramban ke route handler /sesi/* (cookie httpOnly ditulis di server) dan ke endpoint publik
 * aktivasi/reset password. Token tidak pernah lewat sini: yang kembali hanya profil dan waktu kedaluwarsa.
 */
import { ApiError, post } from '@/lib/api';
import type { ProfilSesi } from '@/lib/peran';

interface Envelope<T> {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data: T;
}

async function kirim<T>(url: string, body?: unknown, method: 'POST' | 'GET' = 'POST'): Promise<Envelope<T>> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }

  const json = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok || !json?.success) {
    throw new ApiError(res.status, json?.message ?? `Permintaan gagal (${res.status}).`, json?.errors ?? {}, Number(res.headers.get('retry-after')) || undefined);
  }
  return json;
}

export interface HasilMasuk {
  /** Akun memakai 2FA: lanjutkan dengan kode lewat verifikasi(). */
  perlu_2fa?: boolean;
  tantangan?: string;
  berlaku_menit?: number;
  user?: ProfilSesi;
  kedaluwarsa?: number | null;
}

export const masuk = (email: string, password: string) => kirim<HasilMasuk>('/sesi/masuk', { email, password }).then((r) => r.data);
export const verifikasi = (tantangan: string, kode: string) => kirim<HasilMasuk>('/sesi/verifikasi', { tantangan, kode }).then((r) => r.data);
export const keluar = () => kirim<null>('/sesi/keluar', {});

export interface StatusSesi {
  data: ProfilSesi;
  kedaluwarsa: number | null;
}
export const statusSesi = () => kirim<ProfilSesi>('/sesi/saya', undefined, 'GET').then((r) => ({ data: r.data, kedaluwarsa: (r as unknown as { kedaluwarsa: number | null }).kedaluwarsa }) as StatusSesi);
export const perpanjang = () => kirim<{ kedaluwarsa: number | null }>('/sesi/saya', {}).then((r) => r.data.kedaluwarsa);

// Publik: lewat /api (rewrite ke Laravel), tanpa cookie.
export const lupaPassword = (email: string) => post<null>('auth/lupa-password', { email });
export const resetPassword = (d: { email: string; token: string; password: string; password_confirmation: string }) => post<null>('auth/reset-password', d);
export const aktifkanAkun = (d: { email: string; token: string; password: string; password_confirmation: string }) => post<null>('auth/aktivasi', d);

/** Pesan ramah untuk galat umum; 429 menyebut lama tunggu. */
export function pesanSesi(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 429) return e.retryAfter ? `Terlalu banyak percobaan. Coba lagi dalam ${e.retryAfter} detik.` : 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.';
    return e.message;
  }
  return 'Terjadi kesalahan tak terduga. Coba lagi.';
}
