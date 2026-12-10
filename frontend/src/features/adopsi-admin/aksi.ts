/** Aksi pengajuan adopsi dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { api, hapus, post, put } from '@/lib/api';
import type { Catatan, EfekSerahTerima, HasilScreening, KunciKriteria, PengajuanDetail, Screening, SerahTerima, StatusPengajuan } from './types';

export const ubahStatus = (id: number, status: Exclude<StatusPengajuan, 'MENUNGGU' | 'SELESAI' | 'DIBATALKAN'>) =>
  put<PengajuanDetail>(`admin/adopsi/${id}/status`, { status }, { sesi: true });

export type IsianScreening = Record<KunciKriteria, string> & { hasil_screening: HasilScreening; tanggal_screening?: string };
export const simpanScreening = (id: number, isian: IsianScreening) => {
  const body: Record<string, string> = { hasil_screening: isian.hasil_screening };
  for (const k of ['kelayakan_hunian', 'kestabilan_ekonomi', 'pemahaman_perawatan', 'sikap_proklinik'] as const) body[k] = isian[k];
  if (isian.tanggal_screening) body.tanggal_screening = isian.tanggal_screening;
  return post<Screening>(`admin/adopsi/${id}/screening`, body, { sesi: true });
};

export const tambahCatatan = (id: number, body: { jenis: Catatan['jenis']; isi: string; tanggal_kunjungan?: string }) =>
  post<Catatan>(`admin/adopsi/${id}/catatan`, body, { sesi: true });
export const hapusCatatan = (id: number, catatan: number) => hapus(`admin/adopsi/${id}/catatan/${catatan}`, undefined, { sesi: true });

export function catatSerahTerima(id: number, tanggal: string, dokumen: File | null, foto: File | null) {
  const form = new FormData();
  form.set('tanggal_serah_terima', tanggal);
  if (dokumen) form.set('dokumen_perjanjian', dokumen);
  if (foto) form.set('foto_serah_terima', foto);
  return api<SerahTerima & { efek: EfekSerahTerima }>(`admin/adopsi/${id}/serah-terima`, { method: 'POST', form, sesi: true });
}
export function unggahBerkasSerahTerima(id: number, jenis: 'dokumen_perjanjian' | 'foto_serah_terima', berkas: File) {
  const form = new FormData();
  form.set('jenis', jenis);
  form.set('berkas', berkas);
  return api<SerahTerima>(`admin/serah-terima/${id}/berkas`, { method: 'POST', form, sesi: true });
}
export const kirimUlangAktivasi = (id: number) => post(`admin/adopsi/${id}/kirim-ulang-aktivasi`, {}, { sesi: true });

/**
 * Berkas pribadi (KTP, foto rumah, BAST) tidak punya URL publik: diambil dengan permintaan berotorisasi lewat proxy
 * ber-cookie, lalu dibuka dari blob di peramban. Setiap pengambilan dicatat backend di audit log.
 */
export async function ambilBerkas(path: string): Promise<{ blob: Blob; nama: string | null }> {
  let res: Response;
  try {
    res = await fetch(`/sesi/api/${path}`, { headers: { Accept: '*/*' }, credentials: 'same-origin' });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }
  if (!res.ok) {
    const j = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(res.status === 404 ? 'Berkas tidak ditemukan.' : (j?.message ?? `Berkas gagal dibuka (${res.status}).`));
  }
  const nama = /filename="?([^";]+)"?/.exec(res.headers.get('content-disposition') ?? '')?.[1] ?? null;
  return { blob: await res.blob(), nama };
}
