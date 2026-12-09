import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { NAMA_COOKIE } from '@/lib/cookie';

/**
 * Gerbang pertama untuk area bertanda login: tanpa cookie sesi langsung ke /masuk (membawa tujuan semula).
 * Ini hanya pemeriksaan keberadaan cookie agar pengunjung tak sah tidak sempat memuat apa pun; keabsahan token dan
 * peran diperiksa sungguhan oleh layout admin/adopter ke backend, dan oleh backend pada setiap panggilan API.
 */
export function proxy(req: NextRequest) {
  if (req.cookies.has(NAMA_COOKIE)) return NextResponse.next();

  const tujuan = new URL('/masuk', req.nextUrl.origin);
  tujuan.searchParams.set('lanjut', req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(tujuan);
}

export const config = {
  matcher: ['/admin/:path*', '/adopter/:path*'],
};
