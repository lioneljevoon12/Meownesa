/** Aksi CMS artikel dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { api, get, hapus, post, put } from '@/lib/api';
import type { ArtikelAdminDetail, StatusArtikel } from './types';

export interface IsianArtikel {
  judul: string;
  kategori: string;
  isi: string;
  slug?: string;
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
