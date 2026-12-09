import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import { asalSah, ipKlien, panggilBackend } from '@/lib/sesi';
import { ASAL_DITOLAK, galat, namaPerangkat, teruskanLogin } from '@/lib/sesi-rute';

/** Langkah 1 login: email + password. Akun ber-2FA mendapat tantangan; lainnya langsung menerima cookie sesi. */
export async function POST(req: Request): Promise<NextResponse> {
  if (!(await asalSah())) return ASAL_DITOLAK();

  const b = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  if (typeof b?.email !== 'string' || typeof b.password !== 'string') return galat(422, 'Email dan password wajib diisi.');

  const res = await panggilBackend('auth/login', {
    method: 'POST',
    contentType: 'application/json',
    body: JSON.stringify({ email: b.email.trim(), password: b.password, perangkat: namaPerangkat((await headers()).get('user-agent')) }),
    ip: await ipKlien(),
  });

  return teruskanLogin(res);
}
