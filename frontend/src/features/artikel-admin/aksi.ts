/** Aksi CMS artikel dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { api, get, hapus, post, put } from '@/lib/api';
import type { ArtikelAdminDetail, StatusArtikel } from './types';

export interface IsianArtikel {
  judul: string;
  kategori: string;
  isi: string;
  slug?: string;
  nama_penulis?: string | null;
  status_publikasi: StatusArtikel;
  is_featured: boolean;
  is_pinned: boolean;
}

export const ambilArtikel = (id: number) => get<ArtikelAdminDetail>(`admin/artikel/${id}`, undefined, { sesi: true }).then((r) => r.data);
export const buatArtikel = (d: IsianArtikel) => post<ArtikelAdminDetail>('admin/artikel', d, { sesi: true }).then((r) => r.data);
export const ubahArtikel = (id: number, d: Partial<IsianArtikel>) => put<ArtikelAdminDetail>(`admin/artikel/${id}`, d, { sesi: true }).then((r) => r.data);
export const hapusArtikel = (id: number) => hapus<{ id_artikel: number }>(`admin/artikel/${id}`, undefined, { sesi: true });

export function unggahThumbnail(id: number, berkas: File) {
  const form = new FormData();
  form.set('thumbnail', berkas);
  return api<ArtikelAdminDetail>(`admin/artikel/${id}/thumbnail`, { method: 'POST', form, sesi: true }).then((r) => r.data);
}
export const hapusThumbnail = (id: number) => hapus<ArtikelAdminDetail>(`admin/artikel/${id}/thumbnail`, undefined, { sesi: true });

/** Galeri foto dokumentasi: tiap pemanggilan mengembalikan artikel lengkap dengan galeri terbarunya. */
export function tambahFoto(id: number, berkas: File, keterangan: string) {
  const form = new FormData();
  form.set('foto', berkas);
  if (keterangan.trim()) form.set('keterangan', keterangan.trim());
  return api<ArtikelAdminDetail>(`admin/artikel/${id}/foto`, { method: 'POST', form, sesi: true }).then((r) => r.data);
}
export const ubahKeteranganFoto = (id: number, idFoto: number, keterangan: string) =>
  put<ArtikelAdminDetail>(`admin/artikel/${id}/foto/${idFoto}`, { keterangan: keterangan.trim() }, { sesi: true }).then((r) => r.data);
export const hapusFoto = (id: number, idFoto: number) => hapus<ArtikelAdminDetail>(`admin/artikel/${id}/foto/${idFoto}`, undefined, { sesi: true }).then((r) => r.data);
export const urutkanFoto = (id: number, urutan: number[]) => put<ArtikelAdminDetail>(`admin/artikel/${id}/urutan-foto`, { urutan }, { sesi: true }).then((r) => r.data);
