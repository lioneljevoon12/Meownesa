'use client';

import { Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { KotakSukses, kelasInput, Tombol } from '@/components/form-ui';
import { hariIniWib } from '@/features/feeding/tanggal';
import { JENIS_BERULANG, JENIS_TINDAKAN, type JenisTindakan } from '@/features/kesehatan/types';
import { catatKesehatan, periksaKesehatan } from '../antrean';
import type { PayloadKesehatan, SalinanLokal } from '../types';

interface Props {
  salinan: SalinanLokal;
  idUser: number;
}

const tgl = (s: string) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${s}T00:00:00Z`));

/** Catat tindakan kesehatan satu kucing dari salinan lokal; hasilnya masuk antrean (dikirim otomatis saat ada sinyal). */
export function TabKesehatan({ salinan, idUser }: Props) {
  const hariIni = hariIniWib();
  const [cari, setCari] = useState('');
  const [idKucing, setIdKucing] = useState('');
  const [jenis, setJenis] = useState<JenisTindakan>('Pemeriksaan');
  const [tanggal, setTanggal] = useState(hariIni);
  const [tempo, setTempo] = useState('');
  const [catatan, setCatatan] = useState('');
  const [galat, setGalat] = useState<Partial<Record<keyof PayloadKesehatan, string>>>({});
  const [pesan, setPesan] = useState<string | null>(null);

  const daftar = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return salinan.kucing
      .filter((k) => !q || `${k.nama_kucing} ${k.kode_kucing} ${k.lokasi?.nama_lokasi ?? ''}`.toLowerCase().includes(q))
      .sort((a, b) => a.nama_kucing.localeCompare(b.nama_kucing));
  }, [salinan.kucing, cari]);

  const kucing = salinan.kucing.find((k) => String(k.id_kucing) === idKucing);
  const berulang = JENIS_BERULANG.includes(jenis);

  const riwayat = useMemo(() => {
    if (!kucing) return [];
    const lokal = salinan.kesehatan.filter((r) => r.id_kucing === kucing.id_kucing).map((r) => ({ kunci: `s${r.id_kesehatan}`, tanggal: r.tanggal, jenis: r.jenis_tindakan, belum: false }));
    const antrean = salinan.antrean.flatMap((i) =>
      i.jenis === 'kesehatan' && i.id_user === idUser && i.payload.id_kucing === kucing.id_kucing ? [{ kunci: i.client_uuid, tanggal: i.payload.tanggal, jenis: i.payload.jenis_tindakan, belum: true }] : [],
    );
    return [...antrean, ...lokal].sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 8);
  }, [salinan.kesehatan, salinan.antrean, kucing, idUser]);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setPesan(null);
    const p: PayloadKesehatan = { id_kucing: Number(idKucing) || 0, jenis_tindakan: jenis, tanggal, catatan: catatan.trim() || null, jatuh_tempo_berikutnya: berulang && tempo ? tempo : null };
    const g = periksaKesehatan(p, hariIni, kucing, salinan.kesehatan, salinan.antrean);
    setGalat(g);
    if (Object.keys(g).length) return;
    await catatKesehatan(idUser, p);
    setPesan(`${jenis} untuk ${kucing?.nama_kucing} disimpan di perangkat dan akan dikirim otomatis saat ada sinyal.`);
    setCatatan('');
    setTempo('');
  }

  if (!salinan.kucing.length) return <p className="rounded-2xl border border-line bg-white p-6 text-center text-xs text-ink-muted">Belum ada kucing di salinan lokal.</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <form onSubmit={simpan} noValidate className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card">
        <div>
          <label htmlFor="lap-cari" className="mb-1.5 block text-xs font-bold text-ink">Kucing</label>
          <input id="lap-cari" type="search" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Cari nama, kode, atau lokasi" className={`${kelasInput} mb-2 px-3.5`} />
          <select aria-label="Pilih kucing" value={idKucing} onChange={(e) => setIdKucing(e.target.value)} aria-invalid={!!galat.id_kucing} className={`${kelasInput} px-3.5`}>
            <option value="">— Pilih kucing ({daftar.length}) —</option>
            {daftar.map((k) => <option key={k.id_kucing} value={k.id_kucing}>{k.nama_kucing} · {k.kode_kucing}{k.lokasi ? ` · ${k.lokasi.nama_lokasi}` : ''}</option>)}
          </select>
          {galat.id_kucing && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.id_kucing}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lap-jenis" className="mb-1.5 block text-xs font-bold text-ink">Jenis tindakan</label>
            <select id="lap-jenis" value={jenis} onChange={(e) => setJenis(e.target.value as JenisTindakan)} className={`${kelasInput} px-3.5`}>
              {JENIS_TINDAKAN.map((j) => <option key={j} value={j}>{j}</option>)}
            </select>
            {galat.jenis_tindakan && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.jenis_tindakan}</p>}
          </div>
          <div>
            <label htmlFor="lap-tgl" className="mb-1.5 block text-xs font-bold text-ink">Tanggal tindakan</label>
            <input id="lap-tgl" type="date" value={tanggal} max={hariIni} onChange={(e) => setTanggal(e.target.value)} className={`${kelasInput} px-3.5`} />
            {galat.tanggal && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.tanggal}</p>}
          </div>
        </div>

        {berulang && (
          <div>
            <label htmlFor="lap-tempo" className="mb-1.5 block text-xs font-bold text-ink">Jatuh tempo berikutnya (opsional)</label>
            <input id="lap-tempo" type="date" value={tempo} min={tanggal} onChange={(e) => setTempo(e.target.value)} className={`${kelasInput} px-3.5 sm:max-w-xs`} />
            {galat.jatuh_tempo_berikutnya && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.jatuh_tempo_berikutnya}</p>}
          </div>
        )}

        <div>
          <label htmlFor="lap-catatan" className="mb-1.5 block text-xs font-bold text-ink">Catatan{jenis === 'Lainnya' ? ' (wajib)' : ' (opsional)'}</label>
          <textarea id="lap-catatan" rows={3} maxLength={2000} value={catatan} onChange={(e) => setCatatan(e.target.value)} className={`${kelasInput} px-3.5`} />
          {galat.catatan && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.catatan}</p>}
        </div>

        {pesan && <KotakSukses>{pesan}</KotakSukses>}
        <Tombol type="submit" ikon={Save} className="sm:self-start">Simpan catatan</Tombol>
      </form>

      <aside className="rounded-2xl border border-line bg-white p-5 shadow-card" aria-label="Riwayat kucing terpilih">
        <h3 className="font-display text-sm font-extrabold text-ink">{kucing ? `Riwayat ${kucing.nama_kucing}` : 'Riwayat kucing'}</h3>
        {!kucing ? (
          <p className="mt-2 text-xs text-ink-muted">Pilih kucing untuk melihat tindakan terakhirnya.</p>
        ) : riwayat.length === 0 ? (
          <p className="mt-2 text-xs text-ink-muted">Belum ada tindakan tercatat.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {riwayat.map((r) => (
              <li key={r.kunci} className="flex items-center justify-between gap-2 rounded-xl bg-cream px-3 py-2 text-xs">
                <span><strong className="text-ink">{r.jenis}</strong> <span className="text-ink-muted">· {tgl(r.tanggal)}</span></span>
                {r.belum && <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">Belum terkirim</span>}
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
