'use client';

import { CircleCheck, FileUp, FlaskConical, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { KotakGalat } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { angka } from '@/lib/format';
import { ukuranFoto } from '@/features/kucing-admin/helpers';
import { imporFeeding } from '../aksi';
import { CONTOH_CSV_FEEDING } from '../helpers';
import type { BarisImpor, HasilImpor, StatusBarisImpor } from '../types';

const MAKS_BYTE = 2 * 1024 * 1024;
const BATAS_TAMPIL = 200;

const NAMA_STATUS: Record<StatusBarisImpor, { label: string; kelas: string }> = {
  valid: { label: 'Valid', kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  dibuat: { label: 'Dibuat', kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700' },
  sudah_ada: { label: 'Sudah ada', kelas: 'border-line bg-cream text-ink-light' },
  ditolak: { label: 'Ditolak', kelas: 'border-coral/30 bg-coral-light text-coral' },
};
const NAMA_KOLOM: Record<string, string> = { id_lokasi: 'lokasi', id_kucing: 'kucing', client_uuid: 'baris', status_pemberian: 'status' };

const alasan = (b: BarisImpor) =>
  b.errors ? Object.entries(b.errors).map(([k, v]) => `${NAMA_KOLOM[k] ?? k}: ${v.join(' ')}`).join(' | ') : b.status === 'sudah_ada' ? 'Catatan yang sama sudah ada, dilewati.' : '';

/**
 * Impor riwayat feeding dari CSV. Alurnya sengaja dua langkah: simulasi dulu (tidak menyimpan apa pun), baru impor
 * sungguhan. Tombol impor baru aktif setelah simulasi berkas yang sama menghasilkan baris valid.
 */
export function ImporFeeding() {
  const input = useRef<HTMLInputElement>(null);
  const [berkas, setBerkas] = useState<File | null>(null);
  const [hasil, setHasil] = useState<HasilImpor | null>(null);
  const [sibuk, setSibuk] = useState<'simulasi' | 'impor' | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [saring, setSaring] = useState<StatusBarisImpor | 'semua'>('semua');

  function pilih(f: File | undefined) {
    if (!f) return;
    setHasil(null);
    setSaring('semua');
    setBerkas(null);
    if (input.current) input.current.value = '';
    if (!/\.(csv|txt)$/i.test(f.name)) {
      setGalat('Berkas harus berekstensi .csv atau .txt.');
    } else if (f.size > MAKS_BYTE) {
      setGalat(`${f.name}: ${ukuranFoto(f.size)}, melebihi batas 2 MB.`);
    } else {
      setGalat(null);
      setBerkas(f);
    }
  }

  async function jalankan(simulasi: boolean) {
    if (!berkas) return;
    setGalat(null);
    setSibuk(simulasi ? 'simulasi' : 'impor');
    try {
      const h = await imporFeeding(berkas, simulasi);
      setHasil(h);
      setSaring(h.ringkasan.ditolak > 0 ? 'ditolak' : 'semua');
    } catch (e) {
      setGalat(e instanceof ApiError ? (e.field('berkas') ?? e.message) : 'Berkas gagal diproses. Coba lagi.');
    } finally {
      setSibuk(null);
    }
  }

  function unduhContoh() {
    const url = URL.createObjectURL(new Blob(['﻿', CONTOH_CSV_FEEDING], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contoh-impor-feeding.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  const r = hasil?.ringkasan;
  const bisaImpor = !!hasil?.simulasi && (r?.valid ?? 0) > 0 && sibuk === null;
  const baris = hasil ? hasil.hasil.filter((b) => saring === 'semua' || b.status === saring) : [];
  const tampil = baris.slice(0, BATAS_TAMPIL);
  const chip = r
    ? ([['valid', r.valid], ['dibuat', r.dibuat], ['sudah_ada', r.sudah_ada], ['ditolak', r.ditolak]] as [StatusBarisImpor, number][]).filter(([, n]) => n > 0)
    : [];

  return (
    <section aria-labelledby="judul-impor" className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 shadow-card print:hidden">
      <div>
        <h2 id="judul-impor" className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <FileUp className="h-5 w-5 text-magenta" aria-hidden />
          Impor Riwayat Feeding (CSV)
        </h2>
        <p className="text-xs text-ink-muted">Bawa catatan presensi lama dari spreadsheet. Ekspor sheet ke CSV lebih dulu, lalu jalankan simulasi untuk melihat masalahnya sebelum menyimpan.</p>
      </div>

      <div className="rounded-2xl border border-line bg-cream/40 p-4 text-[11px] leading-relaxed text-ink-light">
        <p className="mb-1 font-bold text-ink">Kolom yang dikenali (judul tidak peka huruf besar/kecil)</p>
        <ul className="list-inside list-disc space-y-0.5">
          <li><strong className="text-ink">tanggal</strong> (YYYY-MM-DD atau DD/MM/YYYY) dan <strong className="text-ink">status</strong> (Tuntas, Belum, Terjadwal; Done dan Not yet juga dikenali), wajib.</li>
          <li><strong className="text-ink">lokasi</strong> (nama lokasi) dan/atau <strong className="text-ink">kode_kucing</strong>, salah satunya wajib. Opsional: kampus, catatan.</li>
          <li>Maksimal 2.000 baris dan 2 MB. Aman diunggah ulang: baris yang sudah ada dilewati, tidak digandakan.</li>
        </ul>
        <button type="button" onClick={unduhContoh} className="mt-2 font-bold text-magenta hover:underline">Unduh contoh berkas</button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" disabled={sibuk !== null} onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta disabled:opacity-60">
          <Upload className="h-4 w-4" aria-hidden />
          {berkas ? 'Ganti berkas' : 'Pilih berkas CSV'}
        </button>
        <input ref={input} type="file" accept=".csv,.txt,text/csv,text/plain" className="sr-only" tabIndex={-1} aria-label="Berkas CSV feeding" onChange={(e) => pilih(e.target.files?.[0])} />
        {berkas && <span className="text-xs text-ink-light"><strong className="text-ink">{berkas.name}</strong> ({ukuranFoto(berkas.size)})</span>}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" disabled={!berkas || sibuk !== null} onClick={() => jalankan(true)} className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50">
          <FlaskConical className="h-4 w-4" aria-hidden />
          {sibuk === 'simulasi' ? 'Memeriksa...' : '1. Simulasi (tidak menyimpan)'}
        </button>
        <button type="button" disabled={!bisaImpor} onClick={() => jalankan(false)} className="inline-flex items-center gap-2 rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark disabled:opacity-50">
          <CircleCheck className="h-4 w-4" aria-hidden />
          {sibuk === 'impor' ? 'Mengimpor...' : `2. Impor ${bisaImpor ? `${angka(r?.valid ?? 0)} baris valid` : 'sekarang'}`}
        </button>
        {berkas && !hasil && <span className="text-[11px] text-ink-muted">Jalankan simulasi dulu agar tombol impor aktif.</span>}
        {hasil?.simulasi && (r?.valid ?? 0) === 0 && (
          <span className={`text-[11px] font-semibold ${r && r.sudah_ada > 0 && r.ditolak === 0 ? 'text-ink-muted' : 'text-coral'}`}>
            {r && r.sudah_ada > 0 && r.ditolak === 0 ? 'Semua baris sudah pernah diimpor, tidak ada yang perlu disimpan.' : 'Tidak ada baris valid, perbaiki berkas lalu simulasi lagi.'}
          </span>
        )}
      </div>

      {galat && <KotakGalat>{galat}</KotakGalat>}

      {hasil && r && (
        <div className="flex flex-col gap-3" aria-live="polite">
          <p className="rounded-xl border border-line bg-cream/50 px-3.5 py-2.5 text-xs font-semibold text-ink">
            {hasil.simulasi
              ? `Simulasi selesai: ${angka(r.valid)} baris valid, ${angka(r.sudah_ada)} sudah ada, ${angka(r.ditolak)} ditolak. Belum ada data yang disimpan.`
              : `Impor selesai: ${angka(r.dibuat)} dibuat, ${angka(r.sudah_ada)} sudah ada, ${angka(r.ditolak)} ditolak.`}
          </p>

          {chip.length > 0 && (
            <div role="group" aria-label="Saring hasil per status" className="flex flex-wrap gap-1.5">
              <button type="button" aria-pressed={saring === 'semua'} onClick={() => setSaring('semua')} className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${saring === 'semua' ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-light hover:border-magenta'}`}>
                Semua ({angka(hasil.hasil.length)})
              </button>
              {chip.map(([s, n]) => (
                <button key={s} type="button" aria-pressed={saring === s} onClick={() => setSaring(s)} className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${saring === s ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-light hover:border-magenta'}`}>
                  {NAMA_STATUS[s].label} ({angka(n)})
                </button>
              ))}
            </div>
          )}

          <div className="max-h-96 overflow-auto rounded-2xl border border-line">
            <table className="w-full min-w-[32rem] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-cream text-[11px] font-bold text-ink-muted">
                <tr>
                  <th scope="col" className="w-20 px-3 py-2">Baris</th>
                  <th scope="col" className="w-28 px-3 py-2">Status</th>
                  <th scope="col" className="px-3 py-2">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tampil.map((b) => (
                  <tr key={b.baris}>
                    <td className="px-3 py-2 font-mono tabular-nums text-ink">{b.baris}</td>
                    <td className="px-3 py-2"><span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${NAMA_STATUS[b.status].kelas}`}>{NAMA_STATUS[b.status].label}</span></td>
                    <td className="px-3 py-2 text-ink-light">{alasan(b) || '-'}</td>
                  </tr>
                ))}
                {tampil.length === 0 && <tr><td colSpan={3} className="px-3 py-6 text-center text-ink-muted">Tidak ada baris untuk ditampilkan.</td></tr>}
              </tbody>
            </table>
          </div>
          {baris.length > BATAS_TAMPIL && <p className="text-[11px] text-ink-muted">Menampilkan {BATAS_TAMPIL} dari {angka(baris.length)} baris. Gunakan penyaring status untuk mempersempit.</p>}
        </div>
      )}
    </section>
  );
}
