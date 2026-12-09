/**
 * Sesi login di sisi SERVER (jangan diimpor dari komponen klien).
 *
 * Token Bearer dari backend TIDAK PERNAH sampai ke JavaScript peramban: ia disimpan di cookie httpOnly dan
 * ditambahkan ke permintaan oleh route handler /sesi/* (lihat app/sesi). Dengan begitu skrip yang menyusup lewat XSS
 * tidak bisa mencuri token, dan SameSite=Lax + pemeriksaan Origin menahan CSRF.
 */
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { cache } from 'react';

import { NAMA_COOKIE } from './cookie';

const PRODUKSI = process.env.NODE_ENV === 'production';
export { NAMA_COOKIE };
export const BACKEND = (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000').replace(/\/$/, '');

/** Perpanjang token ketika sisa umurnya tinggal sekian milidetik (lihat SesiProvider di sisi klien). */
export const AMBANG_PERPANJANG_MS = 15 * 60 * 1000;

export interface Sesi {
  token: string;
  /** Epoch milidetik kedaluwarsa token; null bila backend tidak membatasi. */
  kedaluwarsa: number | null;
}

export type { ProfilSesi } from './peran';
import { berandaPeran, type Peran, type ProfilSesi } from './peran';

/** Baca sesi dari cookie; null bila tidak ada, rusak, atau sudah lewat waktunya. */
export async function bacaSesi(): Promise<Sesi | null> {
  const mentah = (await cookies()).get(NAMA_COOKIE)?.value;
  if (!mentah) return null;

  try {
    const s = JSON.parse(mentah) as { t?: unknown; e?: unknown };
    if (typeof s.t !== 'string' || s.t.length < 20) return null;
    const kedaluwarsa = typeof s.e === 'number' ? s.e : null;
    if (kedaluwarsa !== null && kedaluwarsa <= Date.now()) return null;
    return { token: s.t, kedaluwarsa };
  } catch {
    return null;
  }
}

/** Pasang cookie sesi di respons. Umurnya mengikuti kedaluwarsa token agar tidak ada sisa cookie basi. */
export function tulisSesi(res: NextResponse, token: string, expiresAt: string | null) {
  const kedaluwarsa = expiresAt ? Date.parse(expiresAt) : null;
  const detik = kedaluwarsa ? Math.max(1, Math.floor((kedaluwarsa - Date.now()) / 1000)) : undefined;

  res.cookies.set(NAMA_COOKIE, JSON.stringify({ t: token, e: kedaluwarsa }), {
    httpOnly: true,
    secure: PRODUKSI,
    sameSite: 'lax',
    path: '/',
    ...(detik ? { maxAge: detik } : {}),
  });
}

export function hapusSesi(res: NextResponse) {
  res.cookies.set(NAMA_COOKIE, '', { httpOnly: true, secure: PRODUKSI, sameSite: 'lax', path: '/', maxAge: 0 });
}

/**
 * Tolak permintaan lintas-situs yang mengubah data. Peramban selalu mengirim Origin pada POST/PUT/DELETE; bila
 * ada, harus sama dengan host kita. Tanpa Origin (klien non-peramban, tidak punya cookie kita) dibiarkan lewat.
 */
export async function asalSah(): Promise<boolean> {
  const h = await headers();
  const origin = h.get('origin');
  if (origin) {
    try {
      return new URL(origin).host === (h.get('x-forwarded-host') ?? h.get('host'));
    } catch {
      return false;
    }
  }
  const fetchSite = h.get('sec-fetch-site');
  return !fetchSite || fetchSite === 'same-origin' || fetchSite === 'none';
}

/**
 * IP pengunjung untuk dilaporkan ke backend (pembatas laju per-IP). Dibaca dari entri TERAKHIR X-Forwarded-For, yaitu
 * yang ditambahkan reverse proxy terdekat, sehingga isian palsu dari klien di depannya diabaikan. Tanpa proxy (mis.
 * pengembangan lokal) tidak ada header ini dan backend memakai alamat server ini.
 */
export async function ipKlien(): Promise<string | null> {
  const xff = (await headers()).get('x-forwarded-for');
  const terakhir = xff?.split(',').pop()?.trim();
  return terakhir || null;
}

interface PanggilOpsi {
  method?: string;
  token?: string | null;
  body?: BodyInit | null;
  contentType?: string | null;
  ip?: string | null;
  duplex?: boolean;
}

/** Panggil backend dari server. Tidak melempar galat jaringan: mengembalikan null bila backend tidak terjangkau. */
export async function panggilBackend(path: string, o: PanggilOpsi = {}): Promise<Response | null> {
  const h: Record<string, string> = { Accept: 'application/json' };
  if (o.token) h.Authorization = `Bearer ${o.token}`;
  if (o.contentType) h['Content-Type'] = o.contentType;
  if (o.ip) h['X-Forwarded-For'] = o.ip;

  try {
    return await fetch(`${BACKEND}/api/${path.replace(/^\/+/, '')}`, {
      method: o.method ?? 'GET',
      headers: h,
      body: o.body ?? undefined,
      cache: 'no-store',
      redirect: 'manual',
      ...(o.duplex ? { duplex: 'half' } : {}),
    } as RequestInit);
  } catch {
    return null;
  }
}

/** Profil pemilik sesi (GET /auth/me). null bila belum masuk atau sesinya sudah tidak sah; undefined bila backend mati. */
/** Dibungkus cache() agar layout dan halaman dalam satu permintaan hanya bertanya ke backend sekali. */
export const profilSaya = cache(async (): Promise<ProfilSesi | null | undefined> => {
  const sesi = await bacaSesi();
  if (!sesi) return null;

  const res = await panggilBackend('auth/me', { token: sesi.token });
  if (!res) return undefined;
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) return undefined;

  const json = (await res.json().catch(() => null)) as { data?: ProfilSesi } | null;
  return json?.data ?? null;
});

/**
 * Pastikan pemilik sesi berperan salah satu dari `peran`, selain itu arahkan ke beranda perannya sendiri (atau ke
 * login bila sesinya mati). Mengembalikan profil. Dipanggil di awal setiap halaman yang dibatasi peran.
 */
export async function wajibPeran(peran: Peran[]): Promise<ProfilSesi> {
  const profil = await profilSaya();
  if (!profil) redirect('/sesi/berakhir');
  if (!peran.includes(profil.role)) redirect(berandaPeran(profil.role));
  return profil;
}
