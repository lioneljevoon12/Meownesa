import { Paperclip } from 'lucide-react';
import Link from 'next/link';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { tanggalPanjang } from '@/lib/format';
import type { Pengajuan } from '../types';
import { LencanaHasil, LencanaPengajuan } from './lencana-pengajuan';

const TINDAKAN: Record<string, string> = { MENUNGGU: 'Periksa', SCREENING: 'Review', DISETUJUI: 'Serah Terima' };

export function DaftarAdopsi({ pengajuan }: { pengajuan: Pengajuan[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[52rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-cream/60 text-[11px] font-bold text-ink">
              <th scope="col" className="px-4 py-3.5">Nomor dan tanggal</th>
              <th scope="col" className="px-4 py-3.5">Calon adopter</th>
              <th scope="col" className="px-4 py-3.5">Kucing dituju</th>
              <th scope="col" className="px-4 py-3.5">Pemeriksaan</th>
              <th scope="col" className="px-4 py-3.5">Status</th>
              <th scope="col" className="px-4 py-3.5 text-right"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60 text-xs">
            {pengajuan.map((p) => (
              <tr key={p.id_pengajuan} className="transition hover:bg-cream/40">
                <td className="px-4 py-3.5">
                  <Link href={`/admin/adopsi/${p.id_pengajuan}`} className="font-mono text-xs font-bold text-magenta hover:underline">{p.nomor_pengajuan}</Link>
                  <span className="block text-[11px] text-ink-muted">{tanggalPanjang(p.tanggal_pengajuan)}</span>
                </td>
                <td className="px-4 py-3.5">
                  <strong className="block font-semibold text-ink">{p.nama_pemohon}</strong>
                  <span className="block text-[11px] text-ink-muted">{p.nomor_whatsapp ?? p.email ?? '—'}</span>
                </td>
                <td className="px-4 py-3.5">
                  {p.kucing ? (
                    <span className="flex items-center gap-2.5">
                      <CatPhoto src={p.kucing.foto_utama} alt="" className="h-10 w-10 flex-shrink-0 rounded-xl border border-line" />
                      <span className="min-w-0">
                        <strong className="block truncate font-display text-sm font-bold text-ink">{p.kucing.nama_kucing}</strong>
                        <span className="font-mono text-[11px] text-ink-muted">{p.kucing.kode_kucing}</span>
                      </span>
                    </span>
                  ) : '—'}
                </td>
                <td className="px-4 py-3.5">
                  {p.hasil_screening ? <LencanaHasil hasil={p.hasil_screening} /> : <span className="text-[11px] text-ink-muted">Belum ada hasil</span>}
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-ink-muted"><Paperclip className="h-3 w-3" aria-hidden /> {p.jumlah_lampiran ?? 0} lampiran</span>
                </td>
                <td className="px-4 py-3.5"><LencanaPengajuan status={p.status_pengajuan} /></td>
                <td className="px-4 py-3.5 text-right">
                  <Link href={`/admin/adopsi/${p.id_pengajuan}`} className="inline-flex rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta">
                    {TINDAKAN[p.status_pengajuan] ?? 'Lihat'}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
