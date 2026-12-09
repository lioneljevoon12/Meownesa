import { Cat } from 'lucide-react';
import Link from 'next/link';
import type { AntreanAdopsi } from '../types';

const LENCANA: Record<AntreanAdopsi['status_pengajuan'], { teks: string; kelas: string }> = {
  MENUNGGU: { teks: 'Menunggu', kelas: 'bg-sun text-ink' },
  SCREENING: { teks: 'Screening', kelas: 'bg-purple-100 text-purple-800' },
  DISETUJUI: { teks: 'Disetujui', kelas: 'bg-emerald-100 text-emerald-800' },
};

const usia = (h: number) => (h === 0 ? 'Hari ini' : `${h} hari lalu`);

/** Pengajuan adopsi yang menunggu tindakan admin (prototipe: "Pengajuan Adopsi Terbaru"). */
export function AntreanAdopsiKartu({ antrean, total }: { antrean: AntreanAdopsi[]; total: number }) {
  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card">
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h2 className="font-display text-base font-bold text-ink">Pengajuan Adopsi Terbaru</h2>
        <Link href="/admin/adopsi" className="text-xs font-bold text-magenta hover:underline">Semua ({total}) →</Link>
      </div>

      {antrean.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">Tidak ada pengajuan yang menunggu tindakan.</p>
      ) : (
        <ul className="space-y-3">
          {antrean.map((p) => {
            const l = LENCANA[p.status_pengajuan];
            return (
              <li key={p.id_pengajuan} className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-cream/60 p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-line bg-white text-magenta">
                    <Cat className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <strong className="truncate text-xs font-bold text-ink">{p.nama_pemohon}</strong>
                      <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${l.kelas}`}>{l.teks}</span>
                    </div>
                    <span className="block truncate text-[11px] text-ink-muted">
                      {p.kucing ? p.kucing.nama_kucing : 'Kucing tidak tersedia'} • {p.nomor_pengajuan} • {usia(p.hari_sejak_diajukan)}
                    </span>
                  </div>
                </div>
                <Link href={`/admin/adopsi/${p.id_pengajuan}`} title={p.tindakan_berikutnya} className="flex-shrink-0 rounded-xl bg-magenta px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition hover:bg-magenta-dark">
                  {p.status_pengajuan === 'MENUNGGU' ? 'Periksa' : p.status_pengajuan === 'SCREENING' ? 'Review' : 'Serah Terima'}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
