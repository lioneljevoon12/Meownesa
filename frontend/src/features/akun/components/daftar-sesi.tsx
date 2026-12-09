'use client';

import { LogOut, MonitorSmartphone } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { KotakGalat, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { cabutSesi, daftarSesi, keluarSemuaLain, waktuRelatif, type SesiAktif } from '../api';
import { KartuAkun } from './kartu';

export function DaftarSesi() {
  const [sesi, setSesi] = useState<SesiAktif[] | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [sibuk, setSibuk] = useState<number | 'semua' | null>(null);

  const muat = useCallback(async () => {
    try {
      setSesi(await daftarSesi());
      setGalat(null);
    } catch (e) {
      setGalat(pesanSesi(e));
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  async function cabut(id: number) {
    setSibuk(id);
    try {
      await cabutSesi(id);
      await muat();
    } catch (e) {
      setGalat(pesanSesi(e));
    } finally {
      setSibuk(null);
    }
  }

  async function keluarkanLain() {
    setSibuk('semua');
    try {
      await keluarSemuaLain();
      await muat();
    } catch (e) {
      setGalat(pesanSesi(e));
    } finally {
      setSibuk(null);
    }
  }

  const lain = sesi?.filter((s) => !s.saat_ini).length ?? 0;

  return (
    <KartuAkun ikon={MonitorSmartphone} judul="Sesi Aktif" deskripsi="Perangkat yang sedang masuk dengan akun ini. Keluarkan yang tidak Anda kenali.">
      {galat && <div className="mb-4"><KotakGalat>{galat}</KotakGalat></div>}

      {!sesi && !galat && <p className="text-xs text-ink-muted">Memuat sesi…</p>}

      {sesi && (
        <>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {sesi.map((s) => (
              <li key={s.id_sesi} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-bold text-ink">
                    <span className="truncate">{s.perangkat}</span>
                    {s.saat_ini && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Sesi ini</span>}
                  </p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">
                    Terakhir dipakai {waktuRelatif(s.terakhir_dipakai)} · masuk {waktuRelatif(s.dibuat_pada)}
                  </p>
                </div>
                {!s.saat_ini && (
                  <Tombol type="button" varian="garis" onClick={() => cabut(s.id_sesi)} memuat={sibuk === s.id_sesi} disabled={sibuk !== null} className="px-3 py-2">
                    Keluarkan
                  </Tombol>
                )}
              </li>
            ))}
          </ul>

          {lain > 0 && (
            <Tombol type="button" varian="bahaya" ikon={LogOut} onClick={keluarkanLain} memuat={sibuk === 'semua'} disabled={sibuk !== null} className="mt-4">
              Keluarkan {lain} Sesi Lain
            </Tombol>
          )}
        </>
      )}
    </KartuAkun>
  );
}
