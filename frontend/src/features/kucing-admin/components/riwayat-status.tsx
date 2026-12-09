import { tanggalPanjang } from '@/lib/format';
import type { RiwayatStatus } from '../types';

/** Jejak perubahan status, terbaru di atas. `oleh` kosong berarti dipicu sistem atau pelamar. */
export function RiwayatStatusKucing({ riwayat }: { riwayat: RiwayatStatus[] }) {
  if (riwayat.length === 0) return <p className="text-xs text-ink-muted">Belum ada perubahan status yang tercatat.</p>;

  return (
    <ol className="flex flex-col">
      {riwayat.map((r) => (
        <li key={r.id_riwayat_status} className="relative border-l-2 border-line pb-5 pl-5 last:pb-0">
          <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-magenta" aria-hidden />
          <p className="text-xs font-bold text-ink">{r.status_lama ? `${r.status_lama} → ${r.status_baru}` : `Dicatat sebagai ${r.status_baru}`}</p>
          <p className="text-[11px] text-ink-muted">{tanggalPanjang(r.tanggal)} · {r.oleh?.nama ?? 'Sistem'}</p>
          {r.alasan && <p className="mt-1 text-xs text-ink-light">{r.alasan}</p>}
        </li>
      ))}
    </ol>
  );
}
