export interface LaporanBulanan {
  bulan: string;
  dari: string;
  sampai: string;
  kucing: {
    baru_terdata: number;
    ditandai_almarhum: number;
    ditandai_hilang: number;
    ditemukan_kembali: number;
    di_kampus_saat_ini: number;
  };
  sterilisasi: { tindakan_bulan_ini: number; persentase_saat_ini: number };
  kesehatan: Record<string, number>;
  adopsi: {
    pengajuan_masuk: number;
    pengajuan_per_status: Record<string, number>;
    adopsi_selesai: number;
    rata_rata_hari_proses: number | null;
  };
  pemantauan: { laporan_adopter_masuk: number; pembaruan_dicatat: number };
  feeding: {
    tuntas: number;
    belum: number;
    persen_tuntas: number | null;
    hari_tercatat: number;
    per_lokasi: { id_lokasi: number; nama_lokasi: string | null; nama_kampus: string | null; tuntas: number; belum: number; persen_tuntas: number | null }[];
  };
}

export interface TitikTren {
  bulan: string;
  kucing_baru: number;
  pengajuan_masuk: number;
  adopsi_selesai: number;
  tindakan_sterilisasi: number;
  kucing_tiada_hilang: number;
  feeding_tuntas: number;
  feeding_belum: number;
  persen_tuntas: number | null;
}

export const JENIS_EKSPOR = ['kucing', 'feeding', 'kesehatan', 'adopsi'] as const;
export type JenisEkspor = (typeof JENIS_EKSPOR)[number];

export type StatusBarisImpor = 'valid' | 'dibuat' | 'sudah_ada' | 'ditolak';

export interface BarisImpor {
  baris: number;
  status: StatusBarisImpor;
  id_pemberian?: number;
  errors?: Record<string, string[]>;
}

export interface HasilImpor {
  simulasi: boolean;
  ringkasan: { dibuat: number; sudah_ada: number; ditolak: number; valid: number };
  hasil: BarisImpor[];
}

export const JUMLAH_BULAN_TREN = [6, 12, 24] as const;
