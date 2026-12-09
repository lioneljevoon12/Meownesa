'use client';

import { CircleAlert, CircleCheck, Images, Pencil, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { labelLokasi, labelUsia } from '@/features/kucing/helpers';
import { ApiError } from '@/lib/api';
import { Tombol } from '@/components/form-ui';
import { tandaiMassal } from '../aksi';
import { hariIniWib } from '../helpers';
import type { HasilMassal, KucingAdmin } from '../types';
import { LencanaStatus } from './lencana-status';

const kelasInput = 'w-full rounded-xl border border-line bg-white px-3 py-2 text-xs text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

/**
 * Daftar kucing (tabel atau kartu) dengan pilihan untuk penandaan massal. Penandaan massal hanya untuk status "tiada"
 * (Almarhum/Hilang), sesuai backend; hasil per kucing ditampilkan, termasuk yang dilewati beserta alasannya.
 */
export function DaftarKucingAdmin({ kucing, kartu }: { kucing: KucingAdmin[]; kartu: boolean }) {
  const router = useRouter();
  const [dipilih, setDipilih] = useState<Set<number>>(new Set());
  const [status, setStatus] = useState<'Almarhum' | 'Hilang' | null>(null);
  const [tanggal, setTanggal] = useState(hariIniWib());
  const [alasan, setAlasan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [hasil, setHasil] = useState<HasilMassal | null>(null);

  const semua = kucing.length > 0 && kucing.every((k) => dipilih.has(k.id_kucing));
  const kode = new Map(kucing.map((k) => [k.id_kucing, k.kode_kucing]));

  const ganti = (id: number) =>
    setDipilih((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function kirim() {
    if (!status) return;
    setMemuat(true);
    setGalat(null);
    try {
      const res = await tandaiMassal([...dipilih], status, tanggal, alasan.trim());
      setHasil(res.data);
      setDipilih(new Set());
      setStatus(null);
      setAlasan('');
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? (e.field('tanggal') ?? e.field('status') ?? e.field('ids') ?? e.message) : 'Penandaan gagal. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  const centang = (k: KucingAdmin) => (
    <input
      type="checkbox"
      checked={dipilih.has(k.id_kucing)}
      onChange={() => ganti(k.id_kucing)}
      aria-label={`Pilih ${k.nama_kucing}`}
      className="h-4 w-4 rounded border-line-dark accent-magenta"
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {hasil && (
        <section aria-label="Hasil penandaan" className="rounded-2xl border border-line bg-white p-4 shadow-card">
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-bold text-ink">{hasil.ringkasan.diubah} kucing diubah, {hasil.ringkasan.dilewati} dilewati</p>
            <button type="button" onClick={() => setHasil(null)} aria-label="Tutup hasil" className="text-ink-muted hover:text-ink"><X className="h-4 w-4" aria-hidden /></button>
          </div>
          <ul className="mt-3 flex flex-col gap-1.5 text-xs">
            {hasil.hasil.map((h) => (
              <li key={h.id_kucing} className="flex items-start gap-2">
                {h.status === 'diubah' ? <CircleCheck className="mt-px h-3.5 w-3.5 flex-shrink-0 text-emerald-600" aria-hidden /> : <CircleAlert className="mt-px h-3.5 w-3.5 flex-shrink-0 text-coral" aria-hidden />}
                <span><span className="font-mono font-bold">{h.kode_kucing ?? kode.get(h.id_kucing) ?? `#${h.id_kucing}`}</span> {h.status === 'diubah' ? 'diubah' : `dilewati: ${h.alasan}`}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {dipilih.size > 0 && (
        <section aria-label="Penandaan massal" className="rounded-2xl border border-magenta/30 bg-magenta-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold text-ink">{dipilih.size} kucing dipilih</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setStatus('Almarhum')} aria-pressed={status === 'Almarhum'} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${status === 'Almarhum' ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-cream'}`}>Tandai Almarhum</button>
              <button type="button" onClick={() => setStatus('Hilang')} aria-pressed={status === 'Hilang'} className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${status === 'Hilang' ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:bg-cream'}`}>Tandai Hilang</button>
              <button type="button" onClick={() => { setDipilih(new Set()); setStatus(null); }} className="px-2 text-xs font-bold text-ink-muted hover:text-ink">Batal pilih</button>
            </div>
          </div>
          {status && (
            <div className="mt-4 grid gap-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end">
              <div>
                <label htmlFor="massal-tanggal" className="mb-1 block text-[11px] font-bold text-ink">Tanggal kejadian</label>
                <input id="massal-tanggal" type="date" value={tanggal} max={hariIniWib()} min="2015-01-01" onChange={(e) => setTanggal(e.target.value)} className={kelasInput} />
              </div>
              <div>
                <label htmlFor="massal-alasan" className="mb-1 block text-[11px] font-bold text-ink">Alasan (opsional)</label>
                <input id="massal-alasan" type="text" value={alasan} maxLength={500} onChange={(e) => setAlasan(e.target.value)} placeholder="Contoh: tidak terlihat sejak Agustus" className={kelasInput} />
              </div>
              <Tombol type="button" onClick={kirim} memuat={memuat} disabled={!tanggal}>Tandai {status}</Tombol>
            </div>
          )}
          {galat && <p role="alert" className="mt-3 text-xs font-semibold text-coral">{galat}</p>}
        </section>
      )}

      {kartu ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {kucing.map((k) => (
            <article key={k.id_kucing} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="relative">
                <CatPhoto src={k.foto_utama} alt={k.nama_kucing} className="h-44 w-full" />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-ink/80 px-2 py-0.5 font-mono text-[10px] font-bold text-white">{k.kode_kucing}</span>
                <span className="absolute right-2.5 top-2.5 rounded-md bg-white/90 p-1.5">{centang(k)}</span>
                {(k.jumlah_foto ?? 0) > 1 && (
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-md bg-ink/70 px-2 py-0.5 text-[10px] font-bold text-white"><Images className="h-3 w-3" aria-hidden /> {k.jumlah_foto} foto</span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-base font-extrabold text-ink">{k.nama_kucing}</h3>
                  <LencanaStatus status={k.status_kucing} label={k.status_label} />
                </div>
                <p className="text-[11px] text-ink-muted">{labelLokasi(k) ?? 'Lokasi belum diisi'}</p>
                <p className="text-[11px] text-ink-light">{[k.jenis_kelamin, labelUsia(k), k.status_steril && `Steril: ${k.status_steril}`].filter(Boolean).join(' · ')}</p>
                <Link href={`/admin/kucing/${k.id_kucing}`} className="mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-bold text-magenta hover:underline"><Pencil className="h-3.5 w-3.5" aria-hidden /> Buka dan ubah</Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[56rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-bold text-ink">
                  <th scope="col" className="w-10 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={semua}
                      onChange={() => setDipilih(semua ? new Set() : new Set(kucing.map((k) => k.id_kucing)))}
                      aria-label="Pilih semua kucing di halaman ini"
                      className="h-4 w-4 rounded border-line-dark accent-magenta"
                    />
                  </th>
                  <th scope="col" className="px-4 py-3.5">Kucing</th>
                  <th scope="col" className="px-4 py-3.5">Kode</th>
                  <th scope="col" className="px-4 py-3.5">Lokasi</th>
                  <th scope="col" className="px-4 py-3.5">Gender dan usia</th>
                  <th scope="col" className="px-4 py-3.5">Steril</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {kucing.map((k) => (
                  <tr key={k.id_kucing} className={`transition hover:bg-cream/40 ${dipilih.has(k.id_kucing) ? 'bg-magenta-50/50' : ''}`}>
                    <td className="px-4 py-3">{centang(k)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/kucing/${k.id_kucing}`} className="group flex items-center gap-3">
                        <span className="relative flex-shrink-0">
                          <CatPhoto src={k.foto_utama} alt="" className="h-11 w-11 rounded-xl border border-line" />
                          {(k.jumlah_foto ?? 0) > 1 && <span className="absolute -bottom-1 -right-1 rounded bg-ink/80 px-1 font-mono text-[9px] font-bold text-white" title={`${k.jumlah_foto} foto`}>{k.jumlah_foto}</span>}
                        </span>
                        <span className="min-w-0">
                          <strong className="block font-display text-sm font-bold text-ink group-hover:text-magenta">{k.nama_kucing}</strong>
                          <span className="block max-w-48 truncate text-[11px] text-ink-muted">{k.warna_bulu ?? '—'}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3"><span className="rounded border border-line bg-cream px-2 py-0.5 font-mono text-xs font-bold text-ink">{k.kode_kucing}</span></td>
                    <td className="px-4 py-3">
                      <span className="block font-bold text-ink">{k.lokasi?.nama_kampus ?? '—'}</span>
                      <span className="text-[11px] text-ink-muted">{k.lokasi?.nama_lokasi}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-ink">{k.jenis_kelamin ?? '—'}</span>
                      <span className="block text-[11px] text-ink-muted">{labelUsia(k) ?? '—'}</span>
                    </td>
                    <td className="px-4 py-3 text-ink-light">{k.status_steril ?? '—'}</td>
                    <td className="px-4 py-3"><LencanaStatus status={k.status_kucing} label={k.status_label} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/admin/kucing/${k.id_kucing}`} aria-label={`Buka ${k.nama_kucing}`} className="inline-flex rounded-lg border border-line bg-white p-1.5 text-ink transition hover:border-magenta hover:text-magenta"><Pencil className="h-3.5 w-3.5" aria-hidden /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
