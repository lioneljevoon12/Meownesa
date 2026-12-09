import { Bell, ClipboardList, Sparkles, Stethoscope, Utensils, type LucideIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { StatistikDashboard } from '../types';

interface Kartu {
  label: string;
  nilai: string;
  keterangan: string;
  href: string;
  /** Kelas warna per kartu mengikuti prototipe. */
  hover: string;
  ikonKelas: string;
  ikon: LucideIcon | 'kucing';
  keteranganKelas: string;
  nilaiKelas?: string;
}

function susun(m: StatistikDashboard['metrik']): Kartu[] {
  const f = m.feeding_hari_ini;
  const s = m.persentase_sterilisasi;
  const a = m.antrean_review;

  return [
    {
      label: 'Total Kucing',
      nilai: String(m.total_kucing.nilai),
      keterangan: 'Di area kampus',
      href: '/admin/kucing',
      hover: 'hover:border-magenta/40',
      ikonKelas: 'bg-magenta-50 text-magenta border-magenta/15',
      ikon: 'kucing',
      keteranganKelas: 'text-emerald-600',
    },
    {
      label: 'Siap Adopsi',
      nilai: String(m.siap_adopsi.nilai),
      keterangan: 'Tersedia Publik',
      href: '/admin/kucing?status=Tersedia',
      hover: 'hover:border-sun/60',
      ikonKelas: 'bg-sun/20 text-sun-dark border-sun/30',
      ikon: Sparkles,
      keteranganKelas: 'text-magenta',
    },
    {
      label: 'Antrean Adopsi',
      nilai: String(a.nilai),
      keterangan: a.menunggu > 0 ? `${a.menunggu} Belum Diperiksa` : 'Semua Sudah Diperiksa',
      href: '/admin/adopsi',
      hover: 'hover:border-purple-300',
      ikonKelas: 'bg-purple-50 text-purple-700 border-purple-200',
      ikon: ClipboardList,
      keteranganKelas: 'text-purple-700',
    },
    {
      label: 'Feeding Hari Ini',
      nilai: f.total > 0 ? `${f.tuntas}/${f.total}` : '0',
      keterangan: f.total === 0 ? 'Belum Ada Jadwal' : f.belum > 0 ? `${f.belum} Belum Diberi` : 'Semua Tuntas',
      href: '/admin/feeding',
      hover: 'hover:border-emerald-300',
      ikonKelas: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      ikon: Utensils,
      keteranganKelas: f.belum > 0 ? 'text-coral' : 'text-emerald-600',
    },
    {
      label: 'Status Steril',
      nilai: `${Math.round(s.nilai)}%`,
      keterangan: `${s.sudah} dari ${s.total} Kucing`,
      href: '/admin/kesehatan',
      hover: 'hover:border-blue-300',
      ikonKelas: 'bg-blue-50 text-blue-700 border-blue-200',
      ikon: Stethoscope,
      keteranganKelas: 'text-blue-700',
    },
    {
      label: 'Reminder Tempo',
      nilai: String(m.pengingat_terlambat.nilai),
      keterangan: m.pengingat_terlambat.nilai > 0 ? 'Perlu Follow-up' : `${m.pengingat_terlambat.pemantauan_aktif} Pemantauan Aktif`,
      href: '/admin/pasca-adopsi?status=terlambat',
      hover: 'hover:border-coral/40',
      ikonKelas: 'bg-coral/15 text-coral border-coral/20',
      ikon: Bell,
      keteranganKelas: 'text-coral',
      nilaiKelas: m.pengingat_terlambat.nilai > 0 ? 'text-coral' : 'text-ink',
    },
  ];
}

/** Enam metrik utama (prototipe: grid enam kartu dengan watermark kepala kucing). Tiap kartu menuju daftar terkait. */
export function KartuMetrik({ metrik }: { metrik: StatistikDashboard['metrik'] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {susun(metrik).map((k) => (
        <Link
          key={k.label}
          href={k.href}
          className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white p-4 shadow-card transition ${k.hover}`}
        >
          <Image src="/images/icon-head.png" alt="" width={56} height={56} className="pointer-events-none absolute -bottom-2 -right-2 h-14 w-14 select-none object-contain opacity-10 transition group-hover:opacity-20" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[11px] font-bold text-ink-muted">{k.label}</span>
            <span className={`flex h-7 w-7 items-center justify-center rounded-lg border p-1 shadow-sm ${k.ikonKelas}`}>
              {k.ikon === 'kucing' ? <Image src="/images/icon-head.png" alt="" width={16} height={16} className="h-4 w-4 object-contain" /> : <k.ikon className="h-4 w-4" aria-hidden />}
            </span>
          </div>
          <div className="relative z-10 mt-3">
            <span className={`font-display text-2xl font-extrabold ${k.nilaiKelas ?? 'text-ink'}`}>{k.nilai}</span>
            <span className={`block text-[10px] font-semibold ${k.keteranganKelas}`}>{k.keterangan}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
