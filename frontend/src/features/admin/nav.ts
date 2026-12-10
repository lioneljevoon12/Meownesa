import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  HeartHandshake,
  History,
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  Utensils,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { Peran } from '@/lib/peran';

export interface ItemNav {
  id: string;
  label: string;
  ikon: LucideIcon;
  href: string;
  /** Peran yang melihat menu ini (backend memisahkan jalur admin dan Super Admin). */
  peran: Peran[];
  /** Lencana tetap seperti prototipe; hitungan dinamis menyusul di dasbor (M05). */
  lencana?: { teks: string; kelas: string };
  /** Alamat lain yang tetap menandai menu ini aktif (halaman saudara). */
  alias?: string[];
}

// Urutan dan nama mengikuti prototipe components/admin-layout.js.
export const NAV: ItemNav[] = [
  { id: 'dashboard', label: 'Dashboard', ikon: LayoutDashboard, href: '/admin', peran: ['admin'] },
  { id: 'cats', label: 'Data Populasi Kucing', ikon: ShieldCheck, href: '/admin/kucing', peran: ['admin'] },
  { id: 'feeding', label: 'Feeding Log Harian', ikon: Utensils, href: '/admin/feeding', peran: ['admin'] },
  { id: 'health', label: 'Rekam Medis & Klinik', ikon: Stethoscope, href: '/admin/kesehatan', peran: ['admin'] },
  { id: 'lapangan', label: 'Mode Lapangan (Offline)', ikon: Smartphone, href: '/admin/lapangan', peran: ['admin'] },
  { id: 'adoptions', label: 'Screening Adopsi', ikon: ClipboardCheck, href: '/admin/adopsi', peran: ['admin'] },
  { id: 'monitoring', label: 'Monitoring Pasca-Adopsi', ikon: HeartHandshake, href: '/admin/pasca-adopsi', peran: ['admin'], alias: ['/admin/laporan-adopter'] },
  { id: 'laporan', label: 'Laporan & Ekspor', ikon: BarChart3, href: '/admin/laporan', peran: ['admin'] },
  { id: 'cms', label: 'CMS Artikel & Edukasi', ikon: BookOpen, href: '/admin/artikel', peran: ['admin'] },
  {
    id: 'superadmin',
    label: 'Super Admin & Sistem',
    ikon: ShieldAlert,
    href: '/admin/pengurus',
    peran: ['superadmin'],
    lencana: { teks: 'SUPER', kelas: 'bg-amber-400 text-ink font-black shadow-sm' },
  },
  { id: 'audit', label: 'Audit Log Aktivitas', ikon: History, href: '/admin/audit', peran: ['superadmin'] },
  { id: 'akun', label: 'Akun Saya', ikon: UserRound, href: '/admin/akun', peran: ['admin', 'superadmin'] },
];

export interface JudulHalaman {
  judul: string;
  breadcrumb: string;
}

/** Judul topbar dan breadcrumb per alamat (prototipe mengirimnya lewat atribut data-*). */
export function judulUntuk(path: string): JudulHalaman {
  if (/^\/admin\/adopsi\/\d+$/.test(path)) return { judul: 'Review Pengajuan Adopsi', breadcrumb: 'Screening Adopsi' };
  if (path === '/admin/laporan-adopter') return { judul: 'Laporan Adopter', breadcrumb: 'Monitoring Pasca-Adopsi' };
  if (path === '/admin/lapangan') return { judul: 'Mode Lapangan', breadcrumb: 'Feeding & Kesehatan Offline' };
  if (path === '/admin/notifikasi') return { judul: 'Notifikasi & Pengingat', breadcrumb: 'Notifikasi' };
  if (path === '/admin/kucing/baru') return { judul: 'Tambah Kucing Baru', breadcrumb: 'Data Populasi Kucing' };
  if (/^\/admin\/kucing\/\d+$/.test(path)) return { judul: 'Ubah Data Kucing', breadcrumb: 'Data Populasi Kucing' };
  const item = [...NAV].sort((a, b) => b.href.length - a.href.length).find((n) => path === n.href || path.startsWith(`${n.href}/`));
  if (!item) return { judul: 'Panel Admin', breadcrumb: 'Panel' };
  if (item.id === 'dashboard') return { judul: 'Dashboard Utama', breadcrumb: 'Dashboard' };
  if (item.id === 'akun') return { judul: 'Akun Saya', breadcrumb: 'Akun' };
  return { judul: item.label, breadcrumb: item.label };
}

export function menuUntuk(peran: Peran): ItemNav[] {
  return NAV.filter((n) => n.peran.includes(peran));
}
