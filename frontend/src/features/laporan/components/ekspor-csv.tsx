'use client';

import { Download, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { KotakGalat, KotakSukses } from '@/components/form-ui';
import { NAMA_JENIS_EKSPOR } from '../helpers';
import { unduhCsv } from '../aksi';
import { JENIS_EKSPOR, type JenisEkspor } from '../types';

const kelasTanggal = 'h-9 rounded-xl border border-line bg-cream/30 px-3 text-xs text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

/** Unduh CSV per jenis data. Ekspor adopsi memuat nama dan kontak pemohon, jadi butuh peringatan dan konfirmasi. */
export function EksporCsv() {
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const [pemisah, setPemisah] = useState<'titik_koma' | 'koma'>('titik_koma');
  const [sibuk, setSibuk] = useState<JenisEkspor | null>(null);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sukses, setSukses] = useState<string | null>(null);

  const rentangSalah = !!dari && !!sampai && sampai < dari;

  async function unduh(jenis: JenisEkspor) {
    setGalat(null);
    setSukses(null);
    setSibuk(jenis);
    try {
      const nama = await unduhCsv(jenis, { dari: dari || undefined, sampai: sampai || undefined, pemisah });
      setSukses(`${nama} sudah diunduh.`);
      setKonfirmasi(false);
    } catch (e) {
      setGalat(e instanceof Error ? e.message : 'Berkas gagal diunduh.');
    } finally {
      setSibuk(null);
    }
  }

  return (
    <section aria-labelledby="judul-ekspor" className="flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 shadow-card print:hidden">
      <div>
        <h2 id="judul-ekspor" className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <FileSpreadsheet className="h-5 w-5 text-magenta" aria-hidden />
          Ekspor Data (CSV)
        </h2>
        <p className="text-xs text-ink-muted">Dapat dibuka di Excel. Setiap unduhan dicatat di audit log.</p>
      </div>

      <div className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-2xl border border-line bg-cream/40 p-4">
        <div>
          <label htmlFor="ekspor-dari" className="mb-1 block text-[11px] font-bold text-ink">Dari tanggal</label>
          <input id="ekspor-dari" type="date" value={dari} max={sampai || undefined} onChange={(e) => setDari(e.target.value)} className={kelasTanggal} />
        </div>
        <div>
          <label htmlFor="ekspor-sampai" className="mb-1 block text-[11px] font-bold text-ink">Sampai tanggal</label>
          <input id="ekspor-sampai" type="date" value={sampai} min={dari || undefined} onChange={(e) => setSampai(e.target.value)} className={kelasTanggal} />
        </div>
        <div>
          <label htmlFor="ekspor-pemisah" className="mb-1 block text-[11px] font-bold text-ink">Pemisah kolom</label>
          <select id="ekspor-pemisah" value={pemisah} onChange={(e) => setPemisah(e.target.value as 'titik_koma' | 'koma')} className={kelasTanggal}>
            <option value="titik_koma">Titik koma (Excel Indonesia)</option>
            <option value="koma">Koma</option>
          </select>
        </div>
        <p className="min-w-48 flex-1 text-[11px] text-ink-muted">Rentang tanggal kosong berarti semua data. Data kucing selalu lengkap, tanpa rentang.</p>
      </div>
      {rentangSalah && <p role="alert" className="-mt-2 text-[11px] font-semibold text-coral">Tanggal sampai tidak boleh sebelum tanggal dari.</p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {JENIS_EKSPOR.map((j) => {
          const info = NAMA_JENIS_EKSPOR[j];
          const adopsi = j === 'adopsi';
          return (
            <li key={j} className={`flex flex-col gap-3 rounded-2xl border p-4 ${adopsi ? 'border-coral/40 bg-coral-light/40' : 'border-line bg-white'}`}>
              <div>
                <h3 className="text-sm font-bold text-ink">{info.judul}</h3>
                <p className="text-[11px] text-ink-muted">{info.keterangan}</p>
              </div>
              {adopsi && (
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink">
                  <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
                  <span>Memuat nama dan kontak pemohon (data pribadi). Alamat dan dokumen tidak ikut. Simpan di tempat aman dan hapus setelah dipakai.</span>
                </p>
              )}
              {adopsi && konfirmasi ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={sibuk !== null || rentangSalah} onClick={() => unduh(j)} className="inline-flex items-center gap-2 rounded-xl bg-coral px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60">
                    <Download className="h-3.5 w-3.5" aria-hidden />
                    {sibuk === j ? 'Mengunduh...' : 'Ya, unduh data pribadi'}
                  </button>
                  <button type="button" onClick={() => setKonfirmasi(false)} className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink hover:bg-cream">Batal</button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={sibuk !== null || rentangSalah}
                  onClick={() => (adopsi ? setKonfirmasi(true) : unduh(j))}
                  className="inline-flex w-fit items-center gap-2 rounded-xl border border-magenta/30 bg-white px-3.5 py-2 text-xs font-bold text-magenta transition hover:bg-magenta-50 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  {sibuk === j ? 'Mengunduh...' : 'Unduh CSV'}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {galat && <KotakGalat>{galat}</KotakGalat>}
      {sukses && <KotakSukses>{sukses}</KotakSukses>}
    </section>
  );
}
