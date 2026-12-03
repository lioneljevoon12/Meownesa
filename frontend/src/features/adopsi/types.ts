export type StatusPengajuan = 'MENUNGGU' | 'SCREENING' | 'DISETUJUI' | 'DITOLAK' | 'DIBATALKAN' | 'SELESAI' | string;
export type JenisLampiran = 'KTP' | 'Foto Rumah' | 'Dokumen Pendukung';

export interface TahapPengajuan {
  nama: string;
  selesai: boolean;
}

export interface LampiranPublik {
  id_lampiran: number;
  jenis_lampiran: JenisLampiran;
}

/** Respons pelacakan publik. Tidak pernah memuat email, WhatsApp, alamat, atau jalur berkas. */
export interface PengajuanPublik {
  nomor_pengajuan: string;
  status: StatusPengajuan;
  status_label: string;
  keterangan: string;
  tahap: TahapPengajuan[];
  tanggal_pengajuan: string;
  diperbarui_pada: string | null;
  akan_dihapus_pada: string | null;
  data_dihapus: boolean;
  nama_depan: string | null;
  kucing?: {
    id_kucing: number;
    kode_kucing: string;
    nama_kucing: string;
    foto_utama: string | null;
  };
  lampiran?: LampiranPublik[];
}

/** Respons pengajuan baru: sama seperti pelacakan, ditambah kode tracking (hanya ditampilkan sekali ini). */
export interface PengajuanBaru extends PengajuanPublik {
  kode_tracking: string;
}

export interface HasilUnggah {
  id_lampiran: number;
  jenis_lampiran: JenisLampiran;
  jumlah_lampiran: number;
}

export interface DataPengajuan {
  id_kucing: number;
  nama_pemohon: string;
  nomor_whatsapp: string;
  email: string;
  alamat: string;
  ktp: File;
  fotoRumah: File[];
}
