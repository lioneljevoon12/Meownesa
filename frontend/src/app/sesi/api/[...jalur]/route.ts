import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { asalSah, bacaSesi, hapusSesi, ipKlien, panggilBackend } from '@/lib/sesi';
import { ASAL_DITOLAK, galat, TIDAK_TERJANGKAU } from '@/lib/sesi-rute';

/**
 * Proxy API ber-cookie: peramban memanggil /sesi/api/<jalur> dan token dari cookie httpOnly ditambahkan di sini.
 * Hanya jalur yang memang butuh login yang diteruskan (admin, superadmin, adopter, dan akun sendiri di auth).
 */
const AWALAN = new Set(['admin', 'superadmin', 'adopter', 'auth']);
/** Jalur auth yang tidak boleh lewat proxy ini: login memakai route handler sendiri agar cookie ditulis. */
const AUTH_DILARANG = new Set(['login', 'aktivasi', 'lupa-password', 'reset-password', '2fa/verifikasi', 'perpanjang', 'logout']);
const SEGMEN_SAH = /^[A-Za-z0-9._~-]+$/;
const MAKS_BODY = 25 * 1024 * 1024;
const HEADER_BALASAN = ['content-type', 'content-disposition', 'content-length', 'retry-after'];

type Ctx = { params: Promise<{ jalur: string[] }> };

async function teruskan(req: NextRequest, ctx: Ctx): Promise<NextResponse> {
  const { jalur } = await ctx.params;

  if (!jalur.length || !jalur.every((s) => SEGMEN_SAH.test(s) && s !== '.' && s !== '..') || !AWALAN.has(jalur[0])) {
    return galat(404, 'Data atau endpoint tidak ditemukan.');
  }
  if (jalur[0] === 'auth' && AUTH_DILARANG.has(jalur.slice(1).join('/'))) return galat(404, 'Data atau endpoint tidak ditemukan.');

  const mengubah = req.method !== 'GET' && req.method !== 'HEAD';
  if (mengubah && !(await asalSah())) return ASAL_DITOLAK();

  const sesi = await bacaSesi();
  if (!sesi) return galat(401, 'Sesi berakhir. Silakan masuk kembali.');

  const panjang = Number(req.headers.get('content-length') ?? 0);
  if (panjang > MAKS_BODY) return galat(413, 'Ukuran berkas terlalu besar.');

  const res = await panggilBackend(`${jalur.join('/')}${req.nextUrl.search}`, {
    method: req.method,
    token: sesi.token,
    body: mengubah && req.body ? req.body : null,
    contentType: mengubah ? req.headers.get('content-type') : null,
    ip: await ipKlien(),
    duplex: mengubah && !!req.body,
  });
  if (!res) return TIDAK_TERJANGKAU();

  // Artikel yang disimpan, diarsipkan, atau dihapus admin harus langsung hilang/berubah di web publik, bukan menunggu cache 60 detik.
  if (mengubah && res.ok && jalur[0] === 'admin' && jalur[1] === 'artikel') revalidateTag('artikel', { expire: 0 });

  const h = new Headers({ 'Cache-Control': 'no-store' });
  for (const k of HEADER_BALASAN) {
    const v = res.headers.get(k);
    if (v) h.set(k, v);
  }

  const out = new NextResponse(res.status === 204 ? null : res.body, { status: res.status, headers: h });
  // Token ditolak backend (kedaluwarsa, dicabut, akun ditangguhkan): buang cookie basi agar peramban tahu harus masuk lagi.
  if (res.status === 401) hapusSesi(out);
  return out;
}

export const GET = teruskan;
export const POST = teruskan;
export const PUT = teruskan;
export const DELETE = teruskan;
export const PATCH = teruskan;
