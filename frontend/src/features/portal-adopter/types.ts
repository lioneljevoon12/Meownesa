import type { Kondisi, StatusPemantauan } from '@/features/pasca-adopsi/types';
import type { StatusLaporan } from '@/features/laporan-adopter/types';

/** Batas laporan yang belum ditinjau per adopsi (sama dengan LaporanAdopter::MAKS_MENUNGGU di backend). */
export const MAKS_MENUNGGU = 3;
/** Panjang maksimum catatan (aturan backend). */
export const MAKS_CATATAN = 2000;

/** Satu baris dari GET /adopter/kucing-saya. Tidak memuat kontak atau alamat siapa pun. */
export interface AdopsiSaya {
  id_serah_terima: number;
  nomor_pengajuan: string;
  tanggal_serah_terima: string;
  kucing: { id_kucing: number; kode_kucing: string; nama_kucing: string; foto_utama: string | null };
  pemantauan: {
    status: StatusPemantauan | null;
    kondisi_terkini: Kondisi | null;
    jatuh_tempo: string | null;
    terlambat_hari: number;
    masa_pemantauan_sampai: string | null;
    jumlah_update: number;
  };
  laporan_menunggu: number;
}

/** Catatan pemantauan resmi (yang sudah dicatat pengurus). */
export interface RiwayatResmi {
  tanggal: string;
  kondisi: Kondisi;
  catatan: string | null;
}

/** Maksimal foto per kabar dan batas ukuran per foto (sama dengan FotoLaporanAdopterService di backend). */
export const MAKS_FOTO = 3;

/** Foto lampiran kabar. Berkasnya privat: dibuka lewat permintaan bersesi, `unduh` hanya penanda. */
export interface FotoLaporan {
  id_foto: number;
  unduh: string;
}

/** Kabar yang pernah saya kirim, beserta nasibnya. `alasan_ditolak` hanya terisi bila ditolak. */
export interface LaporanSaya {
  id_laporan: number;
  tanggal: string;
  kondisi: Kondisi;
  catatan: string | null;
  foto: FotoLaporan[];
  status: StatusLaporan;
  alasan_ditolak: string | null;
}

/** GET /adopter/kucing-saya/{id}: ringkasan + riwayat resmi + 20 laporan terbaru. */
export interface DetailAdopsi extends AdopsiSaya {
  riwayat_kondisi: RiwayatResmi[];
  laporan_saya: LaporanSaya[];
}

export interface HasilKirimLaporan {
  id_laporan: number;
  id_serah_terima: number;
  tanggal: string;
  kondisi: Kondisi;
  status: StatusLaporan;
  jumlah_foto: number;
}
