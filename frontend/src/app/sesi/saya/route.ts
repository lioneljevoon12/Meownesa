import { NextResponse } from 'next/server';
import { asalSah, bacaSesi, hapusSesi, panggilBackend, tulisSesi } from '@/lib/sesi';
import { ASAL_DITOLAK, galat, TIDAK_TERJANGKAU } from '@/lib/sesi-rute';

/** Status sesi untuk peramban: profil dan kapan berakhir (token sendiri tidak pernah dikirim ke JavaScript). */
export async function GET(): Promise<NextResponse> {
  const sesi = await bacaSesi();
  if (!sesi) return galat(401, 'Sesi berakhir. Silakan masuk kembali.');

  const res = await panggilBackend('auth/me', { token: sesi.token });
  if (!res) return TIDAK_TERJANGKAU();

  const json = (await res.json().catch(() => null)) as { data?: unknown; message?: string } | null;
  if (!res.ok) {
    const out = galat(res.status, json?.message ?? 'Sesi tidak valid.');
    if (res.status === 401 || res.status === 403) hapusSesi(out);
    return out;
  }

  return NextResponse.json({ success: true, data: json?.data, kedaluwarsa: sesi.kedaluwarsa });
}

/** Perpanjangan yang sedang berjalan per token: dua permintaan serentak memakai satu hasil (yang kedua tidak mencabut token baru). */
const berjalan = new Map<string, Promise<Response | null>>();

/**
 * Tukar token dengan yang baru (umur dimulai ulang) dan perbarui cookie. Backend membatasi sesi pengurus sampai 12 jam
 * sejak login; lewat itu dijawab 401 dan pengguna harus masuk lagi.
 */
export async function POST(): Promise<NextResponse> {
  if (!(await asalSah())) return ASAL_DITOLAK();

  const sesi = await bacaSesi();
  if (!sesi) return galat(401, 'Sesi berakhir. Silakan masuk kembali.');

  let janji = berjalan.get(sesi.token);
  if (!janji) {
    janji = panggilBackend('auth/perpanjang', { method: 'POST', token: sesi.token });
    berjalan.set(sesi.token, janji);
    janji.finally(() => setTimeout(() => berjalan.delete(sesi.token), 5000));
  }

  const res = await janji;
  if (!res) return TIDAK_TERJANGKAU();

  // Satu isi respons boleh dibaca sekali; salin dulu agar permintaan serentak yang berbagi janji sama-sama bisa membacanya.
  const json = (await res.clone().json().catch(() => null)) as { message?: string; data?: { token?: string; expires_at?: string | null } } | null;

  if (!res.ok || !json?.data?.token) {
    const out = galat(res.status === 429 ? 429 : res.status >= 400 ? res.status : 502, json?.message ?? 'Sesi tidak dapat diperpanjang.');
    if (res.status === 401 || res.status === 403) hapusSesi(out);
    return out;
  }

  const out = NextResponse.json({ success: true, data: { kedaluwarsa: json.data.expires_at ? Date.parse(json.data.expires_at) : null } });
  tulisSesi(out, json.data.token, json.data.expires_at ?? null);
  return out;
}
