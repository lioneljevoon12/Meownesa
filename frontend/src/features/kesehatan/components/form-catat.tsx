'use client';

import { Save, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { hariIniWib } from '@/features/kucing-admin/helpers';
import { catatBatch, catatTindakan } from '../aksi';
import { JENIS_BERULANG, JENIS_TINDAKAN, type JenisTindakan, type PilihanKucing, type Prefill } from '../types';

interface Props {
  kucing: PilihanKucing[];
  prefill: (Prefill & { n: number }) | null;
}

/**
 * Catat satu tindakan untuk satu atau banyak kucing. Satu kucing memakai permintaan tunggal; lebih dari satu memakai
 * batch (maks 50 per permintaan) dan menampilkan hasil per kucing, sehingga yang ditolak tidak membatalkan yang lain.
 */
export function FormCatat({ kucing, prefill }: Props) {
  const router = useRouter();
  const [terpilih, setTerpilih] = useState<Set<number>>(new Set());
  const [cari, setCari] = useState('');
  const [jenis, setJenis] = useState<JenisTindakan>('Vaksinasi');
  const [tanggal, setTanggal] = useState(hariIniWib());
  const [tempo, setTempo] = useState('');
  const [catatan, setCatatan] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);
  const [ditolak, setDitolak] = useState<string[]>([]);

  useEffect(() => {
    if (!prefill) return;
    setTerpilih(new Set([prefill.idKucing]));
    setJenis(prefill.jenis);
    setTempo('');
    setPesan(null);
    setGalat(null);
    setUmum(null);
    setDitolak([]);
  }, [prefill]);

  const berulang = JENIS_BERULANG.includes(jenis);
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return q ? kucing.filter((k) => `${k.nama_kucing} ${k.kode_kucing} ${k.lokasi ?? ''}`.toLowerCase().includes(q)) : kucing;
  }, [cari, kucing]);

  const ubahTerpilih = (id: number) =>
    setTerpilih((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    setUmum(null);
    setPesan(null);
    setDitolak([]);
    if (terpilih.size === 0) {
      setUmum('Pilih minimal satu kucing.');
      return;
    }
    const isian = { jenis_tindakan: jenis, tanggal, ...(catatan.trim() ? { catatan: catatan.trim() } : {}), ...(berulang && tempo ? { jatuh_tempo_berikutnya: tempo } : {}) };
    const ids = [...terpilih];
    setMemuat(true);
    try {
      if (ids.length === 1) {
        await catatTindakan(ids[0], isian);
        setPesan('Catatan kesehatan tersimpan.');
      } else {
        let dibuat = 0;
        const gagal: string[] = [];
        for (let i = 0; i < ids.length; i += 50) {
          const potong = ids.slice(i, i + 50);
          const res = await catatBatch(potong, isian);
          res.hasil.forEach((h) => {
            const k = kucing.find((x) => x.id_kucing === potong[h.index]);
            if (h.status === 'ditolak') gagal.push(`${k?.nama_kucing ?? potong[h.index]}: ${(Object.values(h.errors ?? {})[0] as string[] | undefined)?.[0] ?? 'ditolak'}`);
            else dibuat++;
          });
        }
        setPesan(`${dibuat} catatan tersimpan${gagal.length ? `, ${gagal.length} ditolak` : ''}.`);
        setDitolak(gagal);
        if (gagal.length === 0) setTerpilih(new Set());
      }
      setCatatan('');
      setTempo('');
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message);
      } else setUmum('Catatan gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="grid gap-5 lg:grid-cols-2">
      <fieldset className="flex min-w-0 flex-col gap-2">
        <legend className="mb-1.5 text-xs font-bold text-ink">Kucing ({terpilih.size} dipilih)</legend>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
          <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari kucing" placeholder="Cari nama, kode, atau lokasi" className="w-full rounded-xl border border-line bg-cream/30 py-2 pl-9 pr-3 text-xs focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20" />
        </div>
        <ul className="max-h-60 divide-y divide-line/60 overflow-y-auto rounded-xl border border-line bg-white">
          {tampil.length === 0 && <li className="p-3 text-xs text-ink-muted">Tidak ada kucing yang cocok.</li>}
          {tampil.map((k) => (
            <li key={k.id_kucing}>
              <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-xs transition hover:bg-cream/50">
                <input type="checkbox" checked={terpilih.has(k.id_kucing)} onChange={() => ubahTerpilih(k.id_kucing)} className="h-4 w-4 rounded border-line-dark accent-magenta" />
                <span className="min-w-0">
                  <strong className="block truncate font-semibold text-ink">{k.nama_kucing}</strong>
                  <span className="font-mono text-[11px] text-ink-muted">{k.kode_kucing}{k.lokasi ? ` · ${k.lokasi}` : ''}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {terpilih.size > 0 && <button type="button" onClick={() => setTerpilih(new Set())} className="self-start text-[11px] font-bold text-magenta hover:underline">Kosongkan pilihan</button>}
      </fieldset>

      <div className="flex flex-col gap-4">
        <Medan id="jenis-tindakan" label="Jenis tindakan" galat={galat?.field('jenis_tindakan')}>
          {(k, id) => (
            <select id={id} value={jenis} onChange={(e) => setJenis(e.target.value as JenisTindakan)} className={k}>
              {JENIS_TINDAKAN.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
          )}
        </Medan>
        <div className="grid gap-4 sm:grid-cols-2">
          <Medan id="tanggal-tindakan" label="Tanggal tindakan" galat={galat?.field('tanggal')}>
            {(k, id) => <input id={id} type="date" value={tanggal} max={hariIniWib()} min="2015-01-01" onChange={(e) => setTanggal(e.target.value)} className={k} />}
          </Medan>
          {berulang && (
            <Medan id="jatuh-tempo" label="Jatuh tempo berikutnya" galat={galat?.field('jatuh_tempo_berikutnya')} petunjuk="Opsional. Muncul di daftar pengingat.">
              {(k, id) => <input id={id} type="date" value={tempo} min={tanggal} onChange={(e) => setTempo(e.target.value)} className={k} />}
            </Medan>
          )}
        </div>
        <Medan id="catatan-tindakan" label={jenis === 'Lainnya' ? 'Catatan (wajib)' : 'Catatan'} galat={galat?.field('catatan')} petunjuk="Mis. nama klinik, merek vaksin, atau kondisi kucing.">
          {(k, id) => <textarea id={id} rows={3} maxLength={2000} value={catatan} onChange={(e) => setCatatan(e.target.value)} className={k} />}
        </Medan>
        {umum && <KotakGalat>{umum}</KotakGalat>}
        {galat?.field('client_uuid') && <KotakGalat>{galat.field('client_uuid')}</KotakGalat>}
        {pesan && <KotakSukses>{pesan}</KotakSukses>}
        {ditolak.length > 0 && (
          <ul className="list-disc rounded-xl border border-coral/30 bg-coral/10 p-3 pl-7 text-xs font-semibold text-coral">
            {ditolak.map((d) => <li key={d}>{d}</li>)}
          </ul>
        )}
        <div className="flex justify-end">
          <Tombol type="submit" ikon={Save} memuat={memuat}>{terpilih.size > 1 ? `Simpan untuk ${terpilih.size} Kucing` : 'Simpan Catatan'}</Tombol>
        </div>
      </div>
    </form>
  );
}
