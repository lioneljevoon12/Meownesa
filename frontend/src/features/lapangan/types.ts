import type { PemberianMakan, StatusPemberian } from '@/features/feeding/types';
import type { JenisTindakan } from '@/features/kesehatan/types';

/** Salinan lokal data lapangan (diunduh lewat GET admin/sync/pull). Hanya kolom yang dipakai layar lapangan. */
export interface KampusLokal {
  id_kampus: number;
  nama_kampus: string;
}

export interface LokasiLokal {
  id_lokasi: number;
  id_kampus: number;
  nama_lokasi: string;
  kampus: { id_kampus: number; nama_kampus: string } | null;
}

export interface KucingLokal {
  id_kucing: number;
  kode_kucing: string;
  nama_kucing: string;
  jenis_kelamin: string | null;
  status_kucing: string;
  status_steril: string | null;
  lokasi: { id_lokasi: number; nama_lokasi: string; id_kampus: number; nama_kampus: string | null } | null;
}

export interface KesehatanLokal {
  id_kesehatan: number;
  id_kucing: number;
  tanggal: string;
  jenis_tindakan: JenisTindakan;
  catatan: string | null;
  jatuh_tempo_berikutnya: string | null;
}

export type FeedingLokal = PemberianMakan;

export interface PayloadFeeding {
  tanggal: string;
  id_lokasi: number;
  id_kucing: number | null;
  status_pemberian: StatusPemberian;
}

export interface PayloadKesehatan {
  id_kucing: number;
  jenis_tindakan: JenisTindakan;
  tanggal: string;
  catatan: string | null;
  jatuh_tempo_berikutnya: string | null;
}

interface DasarAntrean {
  /** Dipakai juga sebagai client_uuid di backend: pengiriman ulang catatan yang sama tidak menggandakannya. */
  client_uuid: string;
  /** Akun pencatat. Backend mencatat pelaku dari token, jadi antrean hanya dikirim oleh akun yang sama. */
  id_user: number;
  dibuat_pada: number;
  /** menunggu = belum/akan dikirim; ditolak = backend menolak dan alasannya ada di `galat` (butuh keputusan petugas). */
  status: 'menunggu' | 'ditolak';
  galat?: string;
}

export interface AntreanFeeding extends DasarAntrean {
  jenis: 'feeding';
  payload: PayloadFeeding;
}

export interface AntreanKesehatan extends DasarAntrean {
  jenis: 'kesehatan';
  payload: PayloadKesehatan;
}

export type ItemAntrean = AntreanFeeding | AntreanKesehatan;

export interface SalinanLokal {
  kampus: KampusLokal[];
  lokasi: LokasiLokal[];
  kucing: KucingLokal[];
  kesehatan: KesehatanLokal[];
  feeding: FeedingLokal[];
  antrean: ItemAntrean[];
  /** Waktu (ms) penarikan terakhir yang berhasil; null = data belum pernah diunduh di perangkat ini. */
  terakhirSinkron: number | null;
  idUser: number | null;
}
