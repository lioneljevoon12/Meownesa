/** Endpoint akun sendiri, dipanggil lewat proxy ber-cookie (/sesi/api) sehingga token tidak terlihat JavaScript. */
import { get, hapus, post, put } from '@/lib/api';

export interface SesiAktif {
  id_sesi: number;
  perangkat: string;
  dibuat_pada: string | null;
  terakhir_dipakai: string | null;
  kedaluwarsa_pada: string | null;
  saat_ini: boolean;
}

export interface StatusDuaLangkah {
  aktif: boolean;
  diaktifkan_pada: string | null;
  sisa_kode_cadangan: number;
}

export const ubahProfil = (nama: string) => put<{ nama: string }>('auth/profil', { nama }, { sesi: true });

export const ubahPassword = (d: { password_lama: string; password: string; password_confirmation: string }) =>
  post<null>('auth/ubah-password', d, { sesi: true });

export const daftarSesi = () => get<SesiAktif[]>('auth/sesi', undefined, { sesi: true }).then((r) => r.data);
export const cabutSesi = (id: number) => hapus<null>(`auth/sesi/${id}`, undefined, { sesi: true });
export const keluarSemuaLain = () => post<{ jumlah: number }>('auth/keluar-semua-lain', undefined, { sesi: true });

export const statusDuaLangkah = () => get<StatusDuaLangkah>('auth/2fa', undefined, { sesi: true }).then((r) => r.data);
export const siapkanDuaLangkah = (password: string) =>
  post<{ rahasia: string; uri_otpauth: string }>('auth/2fa/siapkan', { password }, { sesi: true }).then((r) => r.data);
export const konfirmasiDuaLangkah = (kode: string) =>
  post<{ kode_cadangan: string[] } & StatusDuaLangkah>('auth/2fa/konfirmasi', { kode }, { sesi: true }).then((r) => r.data);
export const nonaktifkanDuaLangkah = (password: string, kode: string) =>
  post<StatusDuaLangkah>('auth/2fa/nonaktifkan', { password, kode }, { sesi: true }).then((r) => r.data);

const WIB = 'Asia/Jakarta';
export function waktuRelatif(iso: string | null): string {
  if (!iso) return 'Belum pernah';
  const selisih = Date.now() - Date.parse(iso);
  if (selisih < 60_000) return 'Baru saja';
  if (selisih < 3_600_000) return `${Math.floor(selisih / 60_000)} menit lalu`;
  if (selisih < 86_400_000) return `${Math.floor(selisih / 3_600_000)} jam lalu`;
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: WIB }).format(new Date(iso));
}
