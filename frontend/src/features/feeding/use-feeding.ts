'use client';

import { useCallback, useState } from 'react';
import { ApiError } from '@/lib/api';
import { batchFeeding, buatFeeding, hapusFeeding, ubahFeeding, type TargetFeeding } from './aksi';
import type { PemberianMakan, StatusPemberian } from './types';

export const kunci = (t: TargetFeeding) => `${t.tanggal}|${t.id_lokasi}|${t.id_kucing ?? 0}`;

interface Sel {
  id: number;
  status: StatusPemberian;
}

const pesanGalat = (e: unknown) =>
  e instanceof ApiError
    ? (e.field('tanggal') ?? e.field('id_kucing') ?? e.field('status_pemberian') ?? e.message)
    : 'Tidak tersimpan. Periksa koneksi lalu coba lagi.';

/**
 * Keadaan catatan feeding di peramban. Setiap perubahan langsung dikirim ke backend dan keadaan lokal baru berubah
 * setelah berhasil, jadi layar tidak pernah menampilkan "tuntas" untuk catatan yang tidak tersimpan.
 */
export function useFeeding(awal: PemberianMakan[]) {
  const [peta, setPeta] = useState<Map<string, Sel>>(() => {
    const m = new Map<string, Sel>();
    for (const p of awal) {
      if (p.lokasi) m.set(kunci({ tanggal: p.tanggal, id_lokasi: p.lokasi.id_lokasi, id_kucing: p.kucing?.id_kucing ?? null }), { id: p.id_pemberian, status: p.status_pemberian });
    }
    return m;
  });
  const [sibuk, setSibuk] = useState<ReadonlySet<string>>(new Set());
  const [galat, setGalat] = useState<Record<string, string>>({});
  const [pesan, setPesan] = useState<string | null>(null);

  const tandaiSibuk = (k: string[], nilai: boolean) =>
    setSibuk((s) => {
      const n = new Set(s);
      for (const x of k) nilai ? n.add(x) : n.delete(x);
      return n;
    });
  const setGalatKunci = (k: string, teks: string | null) =>
    setGalat((g) => {
      const n = { ...g };
      if (teks) n[k] = teks;
      else delete n[k];
      return n;
    });

  /** status null = hapus catatan. */
  const atur = useCallback(
    async (t: TargetFeeding, status: StatusPemberian | null) => {
      const k = kunci(t);
      const ada = peta.get(k);
      if (!ada && status === null) return;
      if (ada && ada.status === status) return;

      tandaiSibuk([k], true);
      setGalatKunci(k, null);
      setPesan(null);
      try {
        if (status === null && ada) {
          await hapusFeeding(ada.id);
          setPeta((m) => { const n = new Map(m); n.delete(k); return n; });
        } else if (status && ada) {
          const baru = await ubahFeeding(ada.id, status);
          setPeta((m) => new Map(m).set(k, { id: baru.id_pemberian, status: baru.status_pemberian }));
        } else if (status) {
          const baru = await buatFeeding(t, status);
          setPeta((m) => new Map(m).set(k, { id: baru.id_pemberian, status: baru.status_pemberian }));
        }
      } catch (e) {
        setGalatKunci(k, pesanGalat(e));
      } finally {
        tandaiSibuk([k], false);
      }
    },
    [peta],
  );

  /** Tandai banyak titik Tuntas sekaligus: yang belum ada dibuat lewat satu batch, yang sudah ada diubah satu per satu. */
  const tuntaskan = useCallback(
    async (targets: TargetFeeding[]) => {
      const perlu = targets.filter((t) => peta.get(kunci(t))?.status !== 'Tuntas');
      if (perlu.length === 0) {
        setPesan('Semuanya sudah tuntas.');
        return;
      }
      const semua = perlu.map(kunci);
      tandaiSibuk(semua, true);
      setPesan(null);
      const baru = perlu.filter((t) => !peta.has(kunci(t)));
      const ubah = perlu.filter((t) => peta.has(kunci(t)));
      let gagal = 0;
      let berhasil = 0;
      const hasil = new Map<string, Sel>();
      const g: Record<string, string> = {};

      try {
        for (let i = 0; i < baru.length; i += 100) {
          const potong = baru.slice(i, i + 100);
          try {
            const res = await batchFeeding(potong, 'Tuntas');
            res.hasil.forEach((h) => {
              const t = potong[h.index];
              if (h.status !== 'ditolak' && h.id_pemberian) {
                hasil.set(kunci(t), { id: h.id_pemberian, status: 'Tuntas' });
                berhasil++;
              } else {
                gagal++;
                g[kunci(t)] = (Object.values(h.errors ?? {})[0] as string[] | undefined)?.[0] ?? 'Ditolak.';
              }
            });
          } catch (e) {
            gagal += potong.length;
            potong.forEach((t) => { g[kunci(t)] = pesanGalat(e); });
          }
        }
        await Promise.all(
          ubah.map(async (t) => {
            const ada = peta.get(kunci(t))!;
            try {
              const b = await ubahFeeding(ada.id, 'Tuntas');
              hasil.set(kunci(t), { id: b.id_pemberian, status: 'Tuntas' });
              berhasil++;
            } catch (e) {
              gagal++;
              g[kunci(t)] = pesanGalat(e);
            }
          }),
        );
        setPeta((m) => { const n = new Map(m); hasil.forEach((v, k) => n.set(k, v)); return n; });
        setGalat((x) => ({ ...x, ...g }));
        setPesan(gagal ? `${berhasil} ditandai tuntas, ${gagal} gagal (lihat tanda merah).` : `${berhasil} titik ditandai tuntas.`);
      } finally {
        tandaiSibuk(semua, false);
      }
    },
    [peta],
  );

  return { peta, sibuk, galat, pesan, atur, tuntaskan };
}
