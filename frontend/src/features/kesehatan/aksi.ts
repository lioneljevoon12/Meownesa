/** Aksi kesehatan dari peramban, lewat proxy ber-cookie (/sesi/api). */
import { hapus, post } from '@/lib/api';
import type { JenisTindakan, RiwayatKesehatan } from './types';

export interface IsianTindakan {
  jenis_tindakan: JenisTindakan;
  tanggal: string;
  catatan?: string;
  jatuh_tempo_berikutnya?: string;
}

const uuid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : undefined);

export const catatTindakan = (idKucing: number, d: IsianTindakan) =>
  post<RiwayatKesehatan>(`admin/kucing/${idKucing}/kesehatan`, { ...d, client_uuid: uuid() }, { sesi: true });

interface HasilBatch {
  ringkasan: { dibuat: number; sudah_ada: number; ditolak: number };
  hasil: { index: number; status: 'dibuat' | 'sudah_ada' | 'ditolak'; errors?: Record<string, string[]> }[];
}

/** Satu tindakan untuk banyak kucing (mis. vaksin massal), sampai 50 per permintaan; hasil dikembalikan per kucing. */
export const catatBatch = (idKucing: number[], d: IsianTindakan) =>
  post<HasilBatch>('admin/kesehatan/batch', { entries: idKucing.map((id) => ({ ...d, id_kucing: id, client_uuid: uuid() })) }, { sesi: true }).then((r) => r.data);

export const hapusTindakan = (id: number) => hapus(`admin/kesehatan/${id}`, undefined, { sesi: true });
