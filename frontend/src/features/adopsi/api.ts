import { api, ApiError, get } from '@/lib/api';
import type { Kucing } from '@/features/kucing/types';
import type { DataPengajuan, HasilUnggah, JenisLampiran, PengajuanBaru, PengajuanPublik } from './types';

/** Kucing yang boleh diajukan (status Tersedia), untuk pemilih kucing di formulir. Dipanggil dari server. */
export async function kucingTersedia(): Promise<Kucing[]> {
  const res = await get<Kucing[]>('kucing', { status: 'Tersedia', sort: 'nama', per_page: 50 }, { revalidate: 30 });
  return res.data;
}

export interface HasilPengajuan {
  pengajuan: PengajuanBaru;
  /** Nama berkas tambahan yang gagal diunggah setelah pengajuan tersimpan (dapat diunggah ulang dari halaman pelacakan). */
  gagalUnggah: string[];
}

/**
 * Mengirim pengajuan. Backend menerima satu KTP dan satu foto rumah pada permintaan pertama;
 * foto rumah berikutnya diunggah satu per satu memakai kode tracking yang baru diterima.
 */
export async function ajukanAdopsi(d: DataPengajuan): Promise<HasilPengajuan> {
  const form = new FormData();
  form.set('id_kucing', String(d.id_kucing));
  form.set('nama_pemohon', d.nama_pemohon);
  form.set('nomor_whatsapp', d.nomor_whatsapp);
  form.set('email', d.email);
  form.set('alamat', d.alamat);
  form.set('persetujuan_data', '1');
  form.set('ktp', d.ktp);
  if (d.fotoRumah[0]) form.set('foto_rumah', d.fotoRumah[0]);

  const res = await api<PengajuanBaru>('adopsi/ajukan', { method: 'POST', form, anonim: true });
  const pengajuan = res.data;

  const gagalUnggah: string[] = [];
  for (const file of d.fotoRumah.slice(1)) {
    try {
      await unggahLampiran(pengajuan.kode_tracking, 'Foto Rumah', file);
    } catch {
      gagalUnggah.push(file.name);
    }
  }

  return { pengajuan, gagalUnggah };
}

export async function unggahLampiran(kode: string, jenis: JenisLampiran, berkas: File) {
  const form = new FormData();
  form.set('kode_tracking', kode);
  form.set('jenis_lampiran', jenis);
  form.set('berkas', berkas);
  return (await api<HasilUnggah>('adopsi/upload-lampiran', { method: 'POST', form, anonim: true })).data;
}

/** Nomor pengajuan bersifat opsional di backend, tetapi bila diisi harus cocok. */
export async function lacakPengajuan(kode: string, nomor?: string) {
  const res = await api<PengajuanPublik>(`adopsi/tracking/${encodeURIComponent(kode.trim().toUpperCase())}`, {
    query: { nomor_pengajuan: nomor?.trim().toUpperCase() || undefined },
    anonim: true,
  });
  return res.data;
}

export async function tarikPengajuan(kode: string, nomor: string) {
  const res = await api<PengajuanPublik>(`adopsi/tracking/${encodeURIComponent(kode)}/tarik`, {
    method: 'POST',
    body: { nomor_pengajuan: nomor },
    anonim: true,
  });
  return res.data;
}

export async function hapusLampiran(kode: string, nomor: string, idLampiran: number) {
  await api(`adopsi/tracking/${encodeURIComponent(kode)}/lampiran/${idLampiran}`, {
    method: 'DELETE',
    body: { nomor_pengajuan: nomor },
    anonim: true,
  });
}

/** Pesan galat yang ramah untuk ditampilkan di atas formulir; 422 per field ditangani terpisah lewat ApiError.field(). */
export function pesanGalat(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 429) return 'Terlalu banyak percobaan dalam waktu singkat. Tunggu satu menit, lalu coba lagi.';
    if (e.status === 413) return 'Total ukuran berkas terlalu besar. Kecilkan ukuran foto lalu coba lagi.';
    if (e.status >= 500) return 'Server sedang bermasalah. Data Anda belum terkirim; coba lagi sebentar lagi.';
    return e.message;
  }
  return 'Terjadi kesalahan tak terduga. Coba lagi.';
}
