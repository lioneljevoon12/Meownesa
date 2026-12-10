'use client';

import { ClipboardCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { hariIniWib } from '@/features/kucing-admin/helpers';
import { tanggalPanjang } from '@/lib/format';
import { simpanScreening } from '../aksi';
import { HASIL_SCREENING, KRITERIA, type HasilScreening, type Screening } from '../types';
import { LencanaHasil } from './lencana-pengajuan';

interface Props {
  idPengajuan: number;
  screening: Screening | null;
  /** Hasil hanya dapat diisi saat status SCREENING; setelah itu dikunci agar dasar keputusan tidak berubah diam-diam. */
  bisaUbah: boolean;
}

export function FormScreening({ idPengajuan, screening, bisaUbah }: Props) {
  const router = useRouter();
  const [isi, setIsi] = useState<Record<string, string>>(() =>
    Object.fromEntries(KRITERIA.map((k) => [k.kunci, screening?.[k.kunci] ?? ''])),
  );
  const [hasil, setHasil] = useState<HasilScreening | ''>(screening?.hasil_screening ?? '');
  const [tanggal, setTanggal] = useState(screening?.tanggal_screening ?? hariIniWib());
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  if (!bisaUbah) {
    if (!screening) return <p className="rounded-xl bg-cream/60 p-4 text-xs text-ink-light">Belum ada hasil pemeriksaan. Hasil diisi setelah pemeriksaan dimulai.</p>;
    return (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <LencanaHasil hasil={screening.hasil_screening} />
          <span>{tanggalPanjang(screening.tanggal_screening)}{screening.petugas ? ` · ${screening.petugas.nama}` : ''}</span>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {KRITERIA.map((k) => (
            <div key={k.kunci} className="rounded-xl border border-line bg-cream/40 p-3">
              <dt className="text-[11px] font-bold text-ink">{k.label}</dt>
              <dd className="mt-1 whitespace-pre-line text-xs text-ink-light">{screening[k.kunci] || '—'}</dd>
            </div>
          ))}
        </dl>
        <p className="text-[11px] text-ink-muted">Hasil terkunci setelah keputusan. Untuk mengoreksi, kembalikan pengajuan ke status Sedang Diperiksa.</p>
      </div>
    );
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (!hasil) {
      setGalat(null);
      setUmum('Pilih hasil pemeriksaan.');
      return;
    }
    setMemuat(true);
    setGalat(null);
    setUmum(null);
    setPesan(null);
    try {
      const res = await simpanScreening(idPengajuan, {
        kelayakan_hunian: isi.kelayakan_hunian,
        kestabilan_ekonomi: isi.kestabilan_ekonomi,
        pemahaman_perawatan: isi.pemahaman_perawatan,
        sikap_proklinik: isi.sikap_proklinik,
        hasil_screening: hasil,
        tanggal_screening: tanggal,
      });
      setPesan(res.message ?? 'Hasil pemeriksaan tersimpan.');
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message);
      } else setUmum('Hasil gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {KRITERIA.map((k) => (
          <Medan key={k.kunci} id={k.kunci} label={k.label} galat={galat?.field(k.kunci)}>
            {(kelas, id) => (
              <textarea
                id={id}
                rows={3}
                maxLength={2000}
                value={isi[k.kunci]}
                onChange={(e) => setIsi((s) => ({ ...s, [k.kunci]: e.target.value }))}
                placeholder={`Contoh: ${k.contoh}`}
                aria-invalid={!!galat?.field(k.kunci) || undefined}
                aria-describedby={galat?.field(k.kunci) ? `${id}-galat` : undefined}
                className={kelas}
              />
            )}
          </Medan>
        ))}
      </div>

      <fieldset>
        <legend className="mb-1.5 text-xs font-bold text-ink">Hasil pemeriksaan</legend>
        <div className="flex flex-wrap gap-2">
          {HASIL_SCREENING.map((h) => (
            <label key={h} className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-bold transition ${hasil === h ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink hover:border-magenta/40'}`}>
              <input type="radio" name="hasil" value={h} checked={hasil === h} onChange={() => setHasil(h)} className="sr-only" />
              {h}
            </label>
          ))}
        </div>
        {galat?.field('hasil_screening') && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galat.field('hasil_screening')}</p>}
        <p className="mt-1.5 text-[11px] text-ink-muted">Hasil Lolos mengharuskan keempat kriteria terisi.</p>
      </fieldset>

      <div className="max-w-xs">
        <Medan id="tgl-screening" label="Tanggal pemeriksaan" galat={galat?.field('tanggal_screening')}>
          {(kelas, id) => <input id={id} type="date" value={tanggal} max={hariIniWib()} min="2020-01-01" onChange={(e) => setTanggal(e.target.value)} className={kelas} />}
        </Medan>
      </div>

      {umum && <KotakGalat>{umum}</KotakGalat>}
      {pesan && <KotakSukses>{pesan}</KotakSukses>}
      {galat?.field('status') && <KotakGalat>{galat.field('status')}</KotakGalat>}
      <div className="flex justify-end">
        <Tombol type="submit" ikon={ClipboardCheck} memuat={memuat}>{screening ? 'Perbarui Hasil Pemeriksaan' : 'Simpan Hasil Pemeriksaan'}</Tombol>
      </div>
    </form>
  );
}
