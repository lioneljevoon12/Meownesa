import { NextRequest, NextResponse } from 'next/server';
import { hapusSesi } from '@/lib/sesi';
import { lanjutAman } from '@/lib/peran';

/**
 * Tujuan pengalihan bila sesi sudah tidak sah (mis. token kedaluwarsa di backend): hapus cookie basi lalu ke halaman masuk.
 * Dipakai layout admin agar tidak terjadi putaran pengalihan antara /admin dan /masuk.
 */
export function GET(req: NextRequest): NextResponse {
  const lanjut = lanjutAman(req.nextUrl.searchParams.get('lanjut'));
  const tujuan = new URL('/masuk', req.nextUrl.origin);
  tujuan.searchParams.set('alasan', 'berakhir');
  if (lanjut) tujuan.searchParams.set('lanjut', lanjut);

  const res = NextResponse.redirect(tujuan);
  hapusSesi(res);
  return res;
}
