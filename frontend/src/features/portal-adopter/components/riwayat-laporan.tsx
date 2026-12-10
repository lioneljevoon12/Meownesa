import { History, Info } from 'lucide-react';
import { tanggalPanjang } from '@/lib/format';
import { KELAS_KONDISI } from '@/features/pasca-adopsi/helpers';
import { ARTI_STATUS_LAPORAN, KELAS_STATUS_LAPORAN, NAMA_STATUS_LAPORAN } from '../helpers';
import { pathFotoAdopter } from '../aksi';
import type { LaporanSaya, RiwayatResmi } from '../types';
import { FotoKabar } from './foto-kabar';

/** Kabar yang pernah dikirim adopter, dengan status tinjauan; yang ditolak menampilkan alasan dari pengurus. */
export function DaftarLaporanSaya({ daftar, idSerahTerima }: { daftar: LaporanSaya[]; idSerahTerima: number }) {
  if (daftar.length === 0) {
    return <p className="rounded-2xl border border-dashed border-line-dark px-4 py-5 text-center text-xs text-ink-muted">Belum ada kabar yang Anda kirim untuk kucing ini.</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {daftar.map((l) => (
        <li key={l.id_laporan} className="rounded-2xl border border-line bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink-muted">{tanggalPanjang(l.tanggal)}</span>
            <span className="flex flex-wrap items-center gap-2">
              <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_KONDISI[l.kondisi]}`}>{l.kondisi}</span>
              <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_STATUS_LAPORAN[l.status]}`}>{NAMA_STATUS_LAPORAN[l.status]}</span>
            </span>
          </div>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-ink-light">{l.catatan ?? <span className="text-ink-muted">Tanpa catatan.</span>}</p>
          <FotoKabar foto={l.foto ?? []} keterangan={`kabar ${tanggalPanjang(l.tanggal)}`} pathFoto={(idFoto) => pathFotoAdopter(idSerahTerima, l.id_laporan, idFoto)} />
          {l.status === 'DITOLAK' ? (
            <p className="mt-3 flex items-start gap-2 rounded-xl border border-coral/30 bg-coral-light px-3 py-2 text-xs text-coral">
              <Info className="mt-px h-4 w-4 flex-shrink-0" aria-hidden />
              <span><strong>Alasan penolakan:</strong> {l.alasan_ditolak ?? 'Pengurus tidak menuliskan alasan. Hubungi pengurus bila perlu penjelasan.'}</span>
            </p>
          ) : (
            <p className="mt-2 text-[11px] text-ink-muted">{ARTI_STATUS_LAPORAN[l.status]}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Catatan pemantauan resmi yang sudah dicatat pengurus, terbaru di atas. */
export function DaftarRiwayatResmi({ daftar }: { daftar: RiwayatResmi[] }) {
  if (daftar.length === 0) {
    return <p className="rounded-2xl border border-dashed border-line-dark px-4 py-5 text-center text-xs text-ink-muted">Belum ada catatan resmi. Catatan muncul di sini setelah pengurus mencatat kabar Anda.</p>;
  }

  return (
    <ol className="flex flex-col gap-3 border-l-2 border-line pl-4">
      {daftar.map((r, i) => (
        <li key={`${r.tanggal}-${i}`} className="relative">
          <span className="absolute -left-[22px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-magenta" aria-hidden />
          <div className="flex flex-wrap items-center gap-2">
            <History className="h-3.5 w-3.5 text-ink-muted" aria-hidden />
            <span className="text-xs font-semibold text-ink-muted">{tanggalPanjang(r.tanggal)}</span>
            <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_KONDISI[r.kondisi]}`}>{r.kondisi}</span>
          </div>
          {r.catatan && <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink-light">{r.catatan}</p>}
        </li>
      ))}
    </ol>
  );
}
