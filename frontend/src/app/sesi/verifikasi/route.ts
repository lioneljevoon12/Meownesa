import { NextResponse } from 'next/server';
import { asalSah, ipKlien, panggilBackend } from '@/lib/sesi';
import { ASAL_DITOLAK, galat, teruskanLogin } from '@/lib/sesi-rute';

/** Langkah 2 login (2FA): tantangan dari langkah 1 + kode TOTP atau kode cadangan. */
export async function POST(req: Request): Promise<NextResponse> {
  if (!(await asalSah())) return ASAL_DITOLAK();

  const b = (await req.json().catch(() => null)) as { tantangan?: unknown; kode?: unknown } | null;
  if (typeof b?.tantangan !== 'string' || typeof b.kode !== 'string') return galat(422, 'Kode verifikasi wajib diisi.');

  const res = await panggilBackend('auth/2fa/verifikasi', {
    method: 'POST',
    contentType: 'application/json',
    body: JSON.stringify({ tantangan: b.tantangan, kode: b.kode }),
    ip: await ipKlien(),
  });

  return teruskanLogin(res);
}
