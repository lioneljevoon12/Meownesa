'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { KotakGalat } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { hapusKondisi } from '../aksi';
import { KELAS_KONDISI } from '../helpers';
import type { CatatanKondisi } from '../types';
import { DialogKondisi } from './dialog-kondisi';

/** Riwayat kondisi satu adopsi, yang terbaru di atas. Catatan boleh dikoreksi atau dihapus (mis. salah catat Meninggal). */
export function RiwayatKondisi({ riwayat }: { riwayat: CatatanKondisi[] }) {
  const router = useRouter();
  const [hapusId, setHapusId] = useState<number | null>(null);
  const [ubah, setUbah] = useState<CatatanKondisi | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const tutup = useCallback(() => setUbah(null), []);

  async function hapus(id: number) {
    setMemuat(true);
    setGalat(null);
    try {
      await hapusKondisi(id);
      setHapusId(null);
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? e.message : 'Catatan gagal dihapus.');
    } finally {
      setMemuat(false);
    }
  }

  if (riwayat.length === 0) return <p className="p-6 text-xs text-ink-muted">Belum ada catatan kondisi. Catat kabar pertama dari adopter lewat tombol Catat.</p>;

  return (
    <div>
      {galat && <div className="p-4"><KotakGalat>{galat}</KotakGalat></div>}
      <ul className="divide-y divide-line/60">
        {riwayat.map((r) => (
          <li key={r.id_pasca_adopsi} className="flex flex-wrap items-start justify-between gap-3 px-5 py-4 text-xs">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_KONDISI[r.status_kondisi]}`}>{r.status_kondisi}</span>
                <strong className="text-ink">{tanggalPanjang(r.tanggal_update)}</strong>
              </p>
              {r.catatan && <p className="mt-1.5 whitespace-pre-line text-ink-light">{r.catatan}</p>}
            </div>
            {hapusId === r.id_pasca_adopsi ? (
              <span className="flex items-center gap-2 text-[11px] font-bold">
                <button type="button" disabled={memuat} onClick={() => hapus(r.id_pasca_adopsi)} className="rounded-md bg-coral px-2.5 py-1.5 text-white disabled:opacity-60">Hapus</button>
                <button type="button" onClick={() => setHapusId(null)} className="text-ink-muted">Batal</button>
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <button type="button" onClick={() => setUbah(r)} aria-label={`Ubah catatan ${r.status_kondisi} ${r.tanggal_update}`} className="rounded-md p-1.5 text-ink-muted hover:bg-cream hover:text-ink"><Pencil className="h-3.5 w-3.5" aria-hidden /></button>
                <button type="button" onClick={() => setHapusId(r.id_pasca_adopsi)} aria-label={`Hapus catatan ${r.status_kondisi} ${r.tanggal_update}`} className="rounded-md p-1.5 text-coral hover:bg-coral-light"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
              </span>
            )}
          </li>
        ))}
      </ul>
      {ubah && <DialogKondisi tetap={null} pilihan={[]} ubah={ubah} tutup={tutup} />}
    </div>
  );
}
