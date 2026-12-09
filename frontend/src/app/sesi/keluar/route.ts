import { NextResponse } from 'next/server';
import { asalSah, bacaSesi, hapusSesi, panggilBackend } from '@/lib/sesi';
import { ASAL_DITOLAK } from '@/lib/sesi-rute';

/** Keluar: cabut token di backend (best effort) dan SELALU hapus cookie, juga bila backend tidak terjangkau. */
export async function POST(): Promise<NextResponse> {
  if (!(await asalSah())) return ASAL_DITOLAK();

  const sesi = await bacaSesi();
  if (sesi) await panggilBackend('auth/logout', { method: 'POST', token: sesi.token });

  const res = NextResponse.json({ success: true, message: 'Anda sudah keluar.' });
  hapusSesi(res);
  return res;
}
