'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { hapusTindakan } from '../aksi';
import type { RiwayatKesehatan } from '../types';

export function RiwayatKucing({ riwayat }: { riwayat: RiwayatKesehatan[] }) {
  const router = useRouter();
  const [hapusId, setHapusId] = useState<number | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function hapus(id: number) {
    setMemuat(true);
    setGalat(null);
    try {
      await hapusTindakan(id);
      setHapusId(null);
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? e.message : 'Catatan gagal dihapus.');
    } finally {
      setMemuat(false);
    }
  }

  if (riwayat.length === 0) return <p className="p-6 text-xs text-ink-muted">Belum ada catatan kesehatan untuk kucing ini.</p>;

  return (
    <div>
      {galat && <div className="p-4"><KotakGalat>{galat}</KotakGalat></div>}
      <ul className="divide-y divide-line/60">
        {riwayat.map((r) => (
          <li key={r.id_kesehatan} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 text-xs">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-magenta/20 bg-magenta-50 px-2 py-0.5 text-[11px] font-bold text-magenta">{r.jenis_tindakan}</span>
                <strong className="text-ink">{tanggalPanjang(r.tanggal)}</strong>
                {r.jatuh_tempo_berikutnya && <span className="text-ink-muted">Berikutnya {tanggalPanjang(r.jatuh_tempo_berikutnya)}</span>}
              </p>
              {r.catatan && <p className="mt-1.5 whitespace-pre-line text-ink-light">{r.catatan}</p>}
            </div>
            {hapusId === r.id_kesehatan ? (
              <span className="flex items-center gap-2 text-[11px] font-bold">
                <button type="button" disabled={memuat} onClick={() => hapus(r.id_kesehatan)} className="rounded-md bg-coral px-2.5 py-1.5 text-white disabled:opacity-60">Hapus</button>
                <button type="button" onClick={() => setHapusId(null)} className="text-ink-muted">Batal</button>
              </span>
            ) : (
              <button type="button" onClick={() => setHapusId(r.id_kesehatan)} aria-label={`Hapus catatan ${r.jenis_tindakan} ${r.tanggal}`} className="rounded-md p-1.5 text-coral hover:bg-coral-light"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
