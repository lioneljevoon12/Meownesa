'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { adaFilterAudit, hrefAudit } from '../url';
import type { FilterAudit, OpsiAudit } from '../types';

const kelasInput = 'rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs font-semibold text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

/** Filter modul, aktivitas, rentang tanggal (WIB), dan urutan. Semuanya hidup di URL dan berlaku seketika. */
export function FilterAuditBar({ filter, opsi, namaPengguna }: { filter: FilterAudit; opsi: OpsiAudit; namaPengguna?: string }) {
  const router = useRouter();
  const [, mulai] = useTransition();
  const [galat, setGalat] = useState<string | null>(null);

  const ke = (ubah: Partial<FilterAudit>) => mulai(() => router.push(hrefAudit(filter, { ...ubah, page: undefined })));

  function ubahTanggal(kunci: 'dari' | 'sampai', nilai: string) {
    const baru = { dari: filter.dari, sampai: filter.sampai, [kunci]: nilai || undefined };
    if (baru.dari && baru.sampai && baru.sampai < baru.dari) {
      setGalat('Tanggal sampai tidak boleh sebelum tanggal dari.');
      return;
    }
    setGalat(null);
    ke({ [kunci]: nilai || undefined });
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
      <div role="search" className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-muted">
          Modul
          <select value={filter.nama_tabel ?? ''} onChange={(e) => ke({ nama_tabel: e.target.value || undefined })} className={kelasInput}>
            <option value="">Semua modul</option>
            {opsi.nama_tabel.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-muted">
          Aktivitas
          <select value={filter.aktivitas ?? ''} onChange={(e) => ke({ aktivitas: e.target.value || undefined })} className={kelasInput}>
            <option value="">Semua aktivitas</option>
            {opsi.aktivitas.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-muted">
          Dari tanggal
          <input type="date" value={filter.dari ?? ''} onChange={(e) => ubahTanggal('dari', e.target.value)} className={kelasInput} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-muted">
          Sampai tanggal
          <input type="date" value={filter.sampai ?? ''} min={filter.dari} onChange={(e) => ubahTanggal('sampai', e.target.value)} className={kelasInput} />
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-bold text-ink-muted">
          Urutan
          <select value={filter.sort ?? ''} onChange={(e) => ke({ sort: e.target.value === 'terlama' ? 'terlama' : undefined })} className={kelasInput}>
            <option value="">Terbaru dulu</option>
            <option value="terlama">Terlama dulu</option>
          </select>
        </label>
        {adaFilterAudit(filter) && <Link href={hrefAudit({ sort: filter.sort })} className="pb-2 text-xs font-bold text-magenta hover:underline">Hapus filter</Link>}
      </div>
      {galat && <p role="alert" className="text-[11px] font-semibold text-coral">{galat}</p>}
      {filter.id_user && (
        <p className="text-xs text-ink-muted">
          Hanya aktivitas <strong className="font-semibold text-ink">{namaPengguna ?? `pengguna #${filter.id_user}`}</strong>.{' '}
          <Link href={hrefAudit(filter, { id_user: undefined, page: undefined })} className="font-bold text-magenta hover:underline">Tampilkan semua pengguna</Link>
        </p>
      )}
    </div>
  );
}
