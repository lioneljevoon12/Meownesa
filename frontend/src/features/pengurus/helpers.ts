import type { Peran } from '@/lib/peran';
import type { FilterAkun, StatusAkun } from './types';

export const NAMA_STATUS_AKUN: Record<StatusAkun, string> = {
  aktif: 'Aktif',
  nonaktif: 'Ditangguhkan',
  menunggu_aktivasi: 'Menunggu aktivasi',
};

export const KELAS_STATUS_AKUN: Record<StatusAkun, string> = {
  aktif: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  nonaktif: 'border-coral/30 bg-coral/10 text-coral',
  menunggu_aktivasi: 'border-amber-200 bg-amber-50 text-amber-800',
};

/** Peran yang boleh difilter (semua peran, termasuk Super Admin dan adopter, terlihat di daftar). */
export const PERAN_FILTER: Peran[] = ['superadmin', 'admin', 'adopter'];

/** Hanya akun admin yang boleh diubah, direset 2FA-nya, atau dibuat lewat halaman ini. */
export const bisaDikelola = (role: Peran) => role === 'admin';

/** Akun admin dan adopter boleh ditangguhkan atau direset password; Super Admin tidak. */
export const bisaDireset = (role: Peran) => role !== 'superadmin';

/** Nama hak akses dari backend (`kucing.kelola`) dibaca manusia. */
export const NAMA_HAK_AKSES: Record<string, string> = {
  'akun.kelola': 'Kelola akun pengurus',
  'role.kelola': 'Kelola peran',
  'audit.lihat': 'Lihat audit log',
  'konfigurasi.kelola': 'Kelola konfigurasi',
  'dashboard.lihat': 'Lihat dasbor',
  'kucing.kelola': 'Kelola data kucing',
  'feeding.kelola': 'Kelola feeding',
  'kesehatan.kelola': 'Kelola kesehatan',
  'adopsi.proses': 'Proses adopsi',
  'serah-terima.kelola': 'Kelola serah terima',
  'pasca-adopsi.kelola': 'Kelola pasca-adopsi',
  'artikel.kelola': 'Kelola artikel',
  'notifikasi.kirim': 'Kirim notifikasi',
  'pengingat.terima': 'Terima pengingat',
};

export const namaHakAkses = (k: string) => NAMA_HAK_AKSES[k] ?? k;

/** Waktu ISO → "10 Des 2026, 21.45 WIB". */
export function waktuWib(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const s = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(d);
  return `${s.replace(' pukul', ',')} WIB`;
}

export function hrefPengurus(f: FilterAkun, ubah: Partial<FilterAkun> = {}) {
  const g = { ...f, ...ubah };
  const q = new URLSearchParams();
  for (const k of ['role', 'status', 'q'] as const) {
    if (g[k]) q.set(k, g[k]!);
  }
  if (g.page && g.page > 1) q.set('page', String(g.page));
  const s = q.toString();
  return s ? `/admin/pengurus?${s}` : '/admin/pengurus';
}
