/** Peran dan tujuan setelah masuk. Aman diimpor dari komponen klien maupun server. */

export type Peran = 'superadmin' | 'admin' | 'adopter';

export interface ProfilSesi {
  id_user: number;
  nama: string;
  email: string;
  role: Peran;
  status_akun: string;
  akses: string[];
  dua_langkah_aktif: boolean;
  token_kedaluwarsa_pada?: string | null;
}

export const LABEL_PERAN: Record<Peran, string> = {
  superadmin: 'Super Admin',
  admin: 'Admin Jaga Satwa',
  adopter: 'Adopter',
};

/** Halaman beranda setiap peran setelah masuk. */
export function berandaPeran(role: Peran): string {
  if (role === 'adopter') return '/adopter';
  // Super Admin tidak mengurus operasional (tak ada dasbor di backend): mulai dari akun pengurus.
  return role === 'superadmin' ? '/admin/pengurus' : '/admin';
}

/** Hanya alamat internal yang boleh jadi tujuan `lanjut` (cegah open redirect). */
export function lanjutAman(nilai: string | null | undefined): string | null {
  if (!nilai || !nilai.startsWith('/') || nilai.startsWith('//') || nilai.includes('\\')) return null;
  return nilai;
}

/** Apakah peran ini boleh membuka alamat itu? Admin dan Super Admin tidak saling mengambil jalur (sama seperti backend). */
export function bolehMembuka(role: Peran, path: string): boolean {
  if (path === '/admin/akun' || path.startsWith('/admin/akun/')) return role !== 'adopter';
  if (path === '/admin/pengurus' || path.startsWith('/admin/pengurus/') || path === '/admin/audit' || path.startsWith('/admin/audit/')) {
    return role === 'superadmin';
  }
  if (path === '/admin' || path.startsWith('/admin/')) return role === 'admin';
  if (path === '/adopter' || path.startsWith('/adopter/')) return role === 'adopter';
  return true;
}
