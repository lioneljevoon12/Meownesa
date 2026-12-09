/** Pembantu route handler /sesi/*: bentuk respons yang sama dengan envelope backend, dan penerusan login. */
import { NextResponse } from 'next/server';
import { hapusSesi, tulisSesi } from './sesi';

export function galat(status: number, message: string, headers?: Record<string, string>) {
  return NextResponse.json({ success: false, message }, { status, headers });
}

export const TIDAK_TERJANGKAU = () => galat(503, 'Server tidak merespons. Coba lagi sebentar lagi.');
export const ASAL_DITOLAK = () => galat(403, 'Permintaan ditolak.');

/** Nama sesi yang mudah dikenali di daftar perangkat, dari User-Agent ("Chrome di Windows"). */
export function namaPerangkat(ua: string | null): string {
  if (!ua) return 'Peramban web';
  const peramban = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Peramban';
  const sistem = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : null;
  return sistem ? `${peramban} di ${sistem}` : peramban;
}

interface DataLogin {
  perlu_2fa?: boolean;
  tantangan?: string;
  berlaku_menit?: number;
  token?: string;
  expires_at?: string | null;
  user?: unknown;
}

/**
 * Teruskan hasil login/verifikasi 2FA dari backend. Token masuk ke cookie httpOnly; yang dikembalikan ke peramban
 * hanya profil dan waktu kedaluwarsa (atau tantangan 2FA).
 */
export async function teruskanLogin(res: Response | null): Promise<NextResponse> {
  if (!res) return TIDAK_TERJANGKAU();

  const json = (await res.json().catch(() => null)) as { success?: boolean; message?: string; errors?: unknown; data?: DataLogin } | null;

  if (!res.ok || !json?.success) {
    const retry = res.headers.get('retry-after');
    return NextResponse.json(
      { success: false, message: json?.message ?? `Permintaan gagal (${res.status}).`, errors: json?.errors ?? {} },
      { status: res.status >= 400 ? res.status : 502, headers: retry ? { 'Retry-After': retry } : undefined },
    );
  }

  const d = json.data ?? {};

  if (d.perlu_2fa && d.tantangan) {
    return NextResponse.json({ success: true, data: { perlu_2fa: true, tantangan: d.tantangan, berlaku_menit: d.berlaku_menit ?? 5 } });
  }

  if (!d.token) return galat(502, 'Respons server tidak sesuai.');

  const out = NextResponse.json({ success: true, data: { user: d.user, kedaluwarsa: d.expires_at ? Date.parse(d.expires_at) : null } });
  tulisSesi(out, d.token, d.expires_at ?? null);
  return out;
}

export { hapusSesi, tulisSesi };
