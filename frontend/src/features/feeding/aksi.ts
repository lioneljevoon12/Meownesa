/** Aksi feeding dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { hapus, post, put } from '@/lib/api';
import type { PemberianMakan, StatusPemberian } from './types';

export interface TargetFeeding {
  tanggal: string;
  id_lokasi: number;
  id_kucing: number | null;
}

/** UUID per pengiriman membuat percobaan ulang (jaringan lemah di lapangan) tidak menggandakan catatan. */
const uuid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : undefined);

export const buatFeeding = (t: TargetFeeding, status: StatusPemberian) =>
  post<PemberianMakan>('admin/feeding', { ...t, status_pemberian: status, client_uuid: uuid() }, { sesi: true }).then((r) => r.data);

export const ubahFeeding = (id: number, status: StatusPemberian) =>
  put<PemberianMakan>(`admin/feeding/${id}`, { status_pemberian: status }, { sesi: true }).then((r) => r.data);

export const hapusFeeding = (id: number) => hapus(`admin/feeding/${id}`, undefined, { sesi: true });

interface HasilBatch {
  ringkasan: { dibuat: number; sudah_ada: number; ditolak: number };
  hasil: { index: number; status: 'dibuat' | 'sudah_ada' | 'ditolak'; id_pemberian?: number; errors?: Record<string, string[]> }[];
}

/** Sampai 100 catatan baru sekaligus; hasil per catatan dikembalikan agar yang ditolak bisa ditampilkan. */
export const batchFeeding = (targets: TargetFeeding[], status: StatusPemberian) =>
  post<HasilBatch>('admin/feeding/batch', { entries: targets.map((t) => ({ ...t, status_pemberian: status, client_uuid: uuid() })) }, { sesi: true }).then((r) => r.data);
