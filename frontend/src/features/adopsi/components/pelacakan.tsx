'use client';

import { Ban, Check, CircleCheck, CircleX, Clock, FileText, GitCommitHorizontal, HeartHandshake, Info, Key, MessageCircle, Paperclip, Search, SearchX, ShieldCheck, Trash2, TriangleAlert, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { hapusLampiran, lacakPengajuan, pesanGalat, tarikPengajuan, unggahLampiran } from '../api';
import { ACCEPT_GAMBAR_PDF, periksaBerkas } from '../berkas';
import type { JenisLampiran, PengajuanPublik } from '../types';

const MAKS_LAMPIRAN = 5;
const JENIS: JenisLampiran[] = ['KTP', 'Foto Rumah', 'Dokumen Pendukung'];

const AKTIF = ['MENUNGGU', 'SCREENING'];

interface Tampilan {
  lencana: string;
  Ikon: typeof Clock;
  kotak: string;
  judul: string;
}

const TAMPILAN: Record<string, Tampilan> = {
  MENUNGGU: { lencana: 'bg-sun text-ink', Ikon: Clock, kotak: 'border-sun bg-sun/15 text-ink', judul: 'Pengajuan Menunggu Pemeriksaan' },
  SCREENING: { lencana: 'bg-sun text-ink', Ikon: Clock, kotak: 'border-sun bg-sun/15 text-ink', judul: 'Proses Verifikasi Berkas Sedang Berjalan' },
  DISETUJUI: { lencana: 'bg-emerald-700 text-white', Ikon: CircleCheck, kotak: 'border-emerald-200 bg-emerald-50 text-emerald-900', judul: 'Selamat! Pengajuan Adopsi Anda Telah Disetujui' },
  SELESAI: { lencana: 'bg-magenta text-white', Ikon: HeartHandshake, kotak: 'border-purple-200 bg-purple-50 text-purple-900', judul: 'Serah Terima Selesai' },
  DITOLAK: { lencana: 'bg-coral text-white', Ikon: CircleX, kotak: 'border-coral/40 bg-coral-light text-ink', judul: 'Pengajuan Belum Dapat Disetujui' },
  DIBATALKAN: { lencana: 'bg-line-dark text-ink', Ikon: Ban, kotak: 'border-line-dark bg-cream-dark text-ink', judul: 'Pengajuan Telah Ditarik' },
};

const TAHAP = [
  { judul: 'Formulir Diterima', isi: 'Data pengajuan tersimpan di sistem.' },
  { judul: 'Screening Jaga Satwa', isi: 'Pemeriksaan kesiapan hunian & finansial.' },
  { judul: 'Keputusan', isi: 'Hasil screening: disetujui atau tidak.' },
  { judul: 'Serah Terima & Monitoring', isi: 'Surat perjanjian & kabar berkala.' },
];

const kelasInput = 'w-full rounded-xl border border-line bg-cream/30 py-2.5 pl-10 pr-4 font-mono text-xs uppercase transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

/** Tanggal ISO di dalam kalimat keterangan dari backend → format panjang Indonesia. */
const rapikanTanggal = (teks: string) => teks.replace(/\d{4}-\d{2}-\d{2}/g, (t) => tanggalPanjang(t));

function bacaHash(): { nomor: string; kode: string } | null {
  const p = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const nomor = p.get('nomor');
  const kode = p.get('kode');
  return nomor && kode ? { nomor, kode } : null;
}

type Fase = 'diam' | 'memuat' | 'tidak-ada' | 'galat';

interface Props {
  kontakUrl: string;
}

/**
 * Pelacakan status pengajuan (prototipe tracking.html). Nomor dan kode hanya hidup di memori halaman:
 * tidak dimasukkan ke URL, penyimpanan lokal, log, maupun analitik. Tautan dari layar sukses membawanya lewat
 * hash (#), yang tidak pernah dikirim browser ke server, lalu hash langsung dibersihkan.
 */
export function Pelacakan({ kontakUrl }: Props) {
  const [nomor, setNomor] = useState('');
  const [kode, setKode] = useState('');
  const [fase, setFase] = useState<Fase>('diam');
  const [pesan, setPesan] = useState<string | null>(null);
  const [data, setData] = useState<PengajuanPublik | null>(null);
  // Kunci yang berhasil dipakai mencari; dipakai ulang untuk tindakan (tarik, hapus/unggah lampiran).
  const kunci = useRef<{ nomor: string; kode: string } | null>(null);
  const hasil = useRef<HTMLDivElement>(null);

  /** `senyap`: penyegaran setelah tindakan (unggah/hapus lampiran); hasil tetap tampil dan tidak digulir ulang. */
  const cari = useCallback(async (n: string, k: string, senyap = false) => {
    if (!senyap) {
      setFase('memuat');
      setPesan(null);
    }
    try {
      const d = await lacakPengajuan(k, n);
      kunci.current = { nomor: d.nomor_pengajuan, kode: k.trim().toUpperCase() };
      setData(d);
      setFase('diam');
      if (!senyap) setTimeout(() => hasil.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (e) {
      setData(null);
      kunci.current = null;
      if (e instanceof ApiError && e.status === 404) setFase('tidak-ada');
      else {
        setFase('galat');
        setPesan(pesanGalat(e));
      }
    }
  }, []);

  useEffect(() => {
    const dariHash = bacaHash();
    if (!dariHash) return;
    history.replaceState(null, '', window.location.pathname);
    setNomor(dariHash.nomor);
    setKode(dariHash.kode);
    void cari(dariHash.nomor, dariHash.kode);
  }, [cari]);

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (fase === 'memuat') return;
    void cari(nomor, kode);
  }

  const muatUlang = async () => {
    if (kunci.current) await cari(kunci.current.nomor, kunci.current.kode, true);
  };

  return (
    <>
      <div className="mb-8 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <form onSubmit={kirim} className="grid items-end gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="nomor-pengajuan" className="mb-1.5 block text-xs font-bold text-ink">
              Nomor Pengajuan <span className="text-coral">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
                <FileText className="h-4 w-4" aria-hidden />
              </span>
              <input id="nomor-pengajuan" required autoComplete="off" spellCheck={false} maxLength={30} value={nomor} onChange={(e) => setNomor(e.target.value)} placeholder="Contoh: ADP-2026-001" className={kelasInput} />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label htmlFor="kode-tracking" className="mb-1.5 block text-xs font-bold text-ink">
              Kode Tracking <span className="text-coral">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
                <Key className="h-4 w-4" aria-hidden />
              </span>
              <input id="kode-tracking" required autoComplete="off" spellCheck={false} maxLength={50} value={kode} onChange={(e) => setKode(e.target.value)} placeholder="Contoh: MN-8F4K-2PQ7-XR9D" className={kelasInput} />
            </div>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={fase === 'memuat'}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-magenta py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Search className="h-3.5 w-3.5" aria-hidden />
              <span>{fase === 'memuat' ? 'Memeriksa…' : 'Periksa Status'}</span>
            </button>
          </div>
        </form>
      </div>

      <div ref={hasil} className="scroll-mt-28" aria-live="polite">
        {fase === 'tidak-ada' && (
          <div className="rounded-3xl border border-line bg-white py-16 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-coral/15 text-coral">
              <SearchX className="h-7 w-7" aria-hidden />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Pengajuan Tidak Ditemukan</h3>
            <p className="mx-auto mt-1 max-w-md px-4 text-xs text-ink-muted">
              Pastikan kombinasi <strong>Nomor Pengajuan</strong> dan <strong>Kode Tracking</strong> yang Anda masukkan sudah sesuai. Jika masih mengalami kendala, hubungi CP relawan Jaga Satwa UNESA.
            </p>
          </div>
        )}

        {fase === 'galat' && pesan && (
          <p role="alert" className="flex items-start gap-2.5 rounded-2xl border border-coral/40 bg-coral-light p-4 text-xs font-semibold text-ink">
            <TriangleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
            <span>{pesan}</span>
          </p>
        )}

        {data && fase === 'diam' && <Hasil data={data} kontakUrl={kontakUrl} kunci={kunci.current!} onUbah={setData} onMuatUlang={muatUlang} />}
      </div>
    </>
  );
}

function Hasil({ data, kontakUrl, kunci, onUbah, onMuatUlang }: { data: PengajuanPublik; kontakUrl: string; kunci: { nomor: string; kode: string }; onUbah: (d: PengajuanPublik) => void; onMuatUlang: () => Promise<void> }) {
  const t = TAMPILAN[data.status] ?? TAMPILAN.MENUNGGU;
  const Ikon = t.Ikon;
  const aktif = AKTIF.includes(data.status) && !data.data_dihapus;
  const gagal = data.status === 'DITOLAK' || data.status === 'DIBATALKAN';
  // Tahap terakhir yang sudah tercapai adalah tahap berjalan; yang sebelumnya selesai, yang sesudahnya menunggu.
  const sekarang = data.tahap.reduce((a, s, i) => (s.selesai ? i : a), 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-8 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-10">
        <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
              <span>
                Nomor Pengajuan: <strong className="font-mono text-magenta">{data.nomor_pengajuan}</strong>
              </span>
              <span aria-hidden>•</span>
              <span>Diajukan: {tanggalPanjang(data.tanggal_pengajuan)}</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-ink">Status Pengajuan Adopsi</h2>
          </div>
          <div className={`flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider shadow-sm ${t.lencana}`}>
            <Ikon className="h-4 w-4" aria-hidden />
            <span>{data.status_label}</span>
          </div>
        </div>

        {data.kucing && (
          <div className="grid items-center gap-6 rounded-2xl border border-line bg-cream/60 p-5 sm:grid-cols-12">
            <CatPhoto src={data.kucing.foto_utama} alt={`Foto ${data.kucing.nama_kucing}`} className="h-32 w-full rounded-xl border border-line sm:col-span-3 sm:h-36" />
            <div className="flex flex-col justify-between gap-2 sm:col-span-9">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-magenta">Kucing yang Diajukan</span>
                <h3 className="font-display text-xl font-extrabold text-ink">{data.kucing.nama_kucing}</h3>
                <p className="text-xs text-ink-muted">Kode kalung {data.kucing.kode_kucing}</p>
              </div>
              <div className="grid gap-2 border-t border-line/60 pt-2 text-xs text-ink-light sm:grid-cols-2">
                <div>
                  <strong>Nama Pemohon:</strong> {data.data_dihapus ? 'Data sudah dihapus' : (data.nama_depan ?? '-')}
                </div>
                <div>
                  <strong>Terakhir Diperbarui:</strong> {data.diperbarui_pada ? tanggalPanjang(data.diperbarui_pada) : '-'}
                </div>
              </div>
            </div>
          </div>
        )}

        <div>
          <h4 className="mb-6 flex items-center gap-2 font-display text-base font-bold text-ink">
            <GitCommitHorizontal className="h-4 w-4 text-magenta" aria-hidden />
            <span>Tahapan Proses Adopsi</span>
          </h4>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {TAHAP.map((s, i) => {
              const selesai = i < sekarang || (i === sekarang && data.status === 'SELESAI');
              const berjalan = i === sekarang && !selesai;
              const akhirGagal = gagal && berjalan;
              const kotak = selesai ? 'border-emerald-300 bg-emerald-50/70 text-emerald-900' : akhirGagal ? 'border-coral bg-coral-light' : berjalan ? 'border-magenta bg-magenta-50 text-magenta-900 shadow-sm ring-2 ring-magenta/20' : 'border-line bg-cream/50 text-ink-muted';
              const bulat = selesai ? 'bg-emerald-700 text-white' : akhirGagal ? 'bg-coral text-white' : berjalan ? 'bg-magenta text-white' : 'bg-line text-ink-muted';
              return (
                <li key={s.judul} aria-current={berjalan ? 'step' : undefined} className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition ${kotak}`}>
                  <div className="flex items-center justify-between">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${bulat}`}>{i + 1}</span>
                    {selesai ? (
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                        <Check className="h-3 w-3" aria-hidden /> Selesai
                      </span>
                    ) : akhirGagal ? (
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-coral">{data.status === 'DITOLAK' ? 'Tidak Disetujui' : 'Ditarik'}</span>
                    ) : berjalan ? (
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-magenta">Tahap Ini</span>
                    ) : (
                      <span className="text-[10px] text-ink-muted">{gagal ? 'Tidak dilanjutkan' : 'Menunggu'}</span>
                    )}
                  </div>
                  <div>
                    <h5 className="font-display text-xs font-bold leading-snug text-ink sm:text-sm">{s.judul}</h5>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{s.isi}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className={`flex flex-col items-start justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${t.kotak}`}>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-sm">
              <Info className="h-4 w-4 text-magenta" aria-hidden />
            </div>
            <div>
              <h5 className="font-display text-sm font-bold text-ink">{t.judul}</h5>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{rapikanTanggal(data.keterangan)}</p>
            </div>
          </div>
          <a href={kontakUrl} target="_blank" rel="noopener noreferrer" className="flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-magenta shadow-sm transition hover:border-magenta">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
            <span>Hubungi CP Relawan</span>
          </a>
        </div>

        {data.data_dihapus ? (
          <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-cream p-4 text-xs text-ink-light">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-600" aria-hidden />
            <span>Data sudah dihapus. Sesuai kebijakan privasi, data pribadi dan seluruh berkas pengajuan ini sudah dihapus dari sistem. Tersisa hanya status pengajuan.</span>
          </p>
        ) : (
          data.akan_dihapus_pada && !data.keterangan.includes(data.akan_dihapus_pada) && (
            <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-cream p-4 text-xs text-ink-light">
              <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-magenta" aria-hidden />
              <span>
                Data pribadi dan berkas Anda dijadwalkan terhapus dari sistem pada <strong>{tanggalPanjang(data.akan_dihapus_pada)}</strong>.
              </span>
            </p>
          )
        )}
      </div>

      {!data.data_dihapus && <Lampiran data={data} aktif={aktif} kunci={kunci} onMuatUlang={onMuatUlang} />}
      {aktif && <TarikPengajuan kunci={kunci} onSelesai={onUbah} />}
    </div>
  );
}

function Lampiran({ data, aktif, kunci, onMuatUlang }: { data: PengajuanPublik; aktif: boolean; kunci: { nomor: string; kode: string }; onMuatUlang: () => Promise<void> }) {
  const daftar = data.lampiran ?? [];
  const [jenis, setJenis] = useState<JenisLampiran>('Foto Rumah');
  const [file, setFile] = useState<File | null>(null);
  const [sibuk, setSibuk] = useState<number | 'unggah' | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const penuh = daftar.length >= MAKS_LAMPIRAN;

  function pesanDari(e: unknown) {
    if (e instanceof ApiError && e.status === 422) return e.field('berkas') ?? e.field('kode_tracking') ?? e.field('jenis_lampiran') ?? e.message;
    return pesanGalat(e);
  }

  async function unggah(e: React.FormEvent) {
    e.preventDefault();
    if (!file || sibuk) return;
    setGalat(null);
    setInfo(null);
    setSibuk('unggah');
    try {
      await unggahLampiran(kunci.kode, jenis, file);
      setFile(null);
      setInfo('Lampiran berhasil diunggah.');
      await onMuatUlang();
    } catch (err) {
      setGalat(pesanDari(err));
    } finally {
      setSibuk(null);
    }
  }

  async function hapus(id: number) {
    if (sibuk) return;
    setGalat(null);
    setInfo(null);
    setSibuk(id);
    try {
      await hapusLampiran(kunci.kode, kunci.nomor, id);
      setInfo('Lampiran dihapus. Anda dapat mengunggah berkas yang benar.');
      await onMuatUlang();
    } catch (err) {
      setGalat(pesanDari(err));
    } finally {
      setSibuk(null);
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h4 className="mb-1 flex items-center gap-2 font-display text-base font-bold text-ink">
        <Paperclip className="h-4 w-4 text-magenta" aria-hidden />
        <span>Lampiran Pengajuan</span>
        <span className="ml-1 rounded-md border border-line bg-cream px-2 py-0.5 text-[11px] font-bold text-ink-muted">
          {daftar.length} / {MAKS_LAMPIRAN}
        </span>
      </h4>
      <p className="mb-4 text-[11px] text-ink-muted">Berkas disimpan privat dan tidak dapat dilihat kembali dari halaman ini.{aktif ? ' Salah unggah? Hapus lalu unggah ulang.' : ''}</p>

      {daftar.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-dark p-4 text-center text-xs text-ink-muted">Belum ada lampiran tercatat.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {daftar.map((l, i) => (
            <li key={l.id_lampiran} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-cream/40 p-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-magenta/10 text-magenta">
                  <FileText className="h-4 w-4" aria-hidden />
                </div>
                <span className="truncate text-xs font-bold text-ink">
                  {l.jenis_lampiran} <span className="font-normal text-ink-muted">#{i + 1}</span>
                </span>
              </div>
              {aktif && (
                <button type="button" onClick={() => hapus(l.id_lampiran)} disabled={sibuk !== null} aria-label={`Hapus lampiran ${l.jenis_lampiran} ${i + 1}`} className="rounded-lg p-1.5 text-ink-muted transition hover:bg-coral-light hover:text-coral disabled:opacity-50">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {aktif && (
        <form onSubmit={unggah} className="mt-5 grid items-end gap-3 border-t border-line pt-5 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label htmlFor="jenis-lampiran" className="mb-1.5 block text-xs font-bold text-ink">
              Jenis
            </label>
            <select id="jenis-lampiran" value={jenis} onChange={(e) => setJenis(e.target.value as JenisLampiran)} className="w-full rounded-xl border border-line bg-cream/30 px-3 py-2.5 text-xs focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20">
              {JENIS.map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-6">
            <label htmlFor="berkas-lampiran" className="mb-1.5 block text-xs font-bold text-ink">
              Berkas <span className="font-normal text-ink-muted">(JPG, PNG, WebP, PDF; maks. 5 MB)</span>
            </label>
            <input
              id="berkas-lampiran"
              type="file"
              accept={ACCEPT_GAMBAR_PDF}
              disabled={penuh}
              key={file ? file.name : 'kosong'}
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                const masalah = f ? periksaBerkas(f) : null;
                setGalat(masalah);
                setFile(masalah ? null : f);
              }}
              className="block w-full rounded-xl border border-line bg-cream/30 text-xs file:mr-3 file:cursor-pointer file:border-0 file:bg-magenta-50 file:px-3 file:py-2.5 file:text-xs file:font-bold file:text-magenta disabled:opacity-50"
            />
          </div>
          <div className="sm:col-span-3">
            <button type="submit" disabled={!file || penuh || sibuk !== null} className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-magenta py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-50">
              <Upload className="h-3.5 w-3.5" aria-hidden />
              <span>{sibuk === 'unggah' ? 'Mengunggah…' : 'Unggah'}</span>
            </button>
          </div>
          {penuh && <p className="text-[11px] text-ink-muted sm:col-span-12">Batas {MAKS_LAMPIRAN} lampiran tercapai. Hapus salah satu untuk menambah yang baru.</p>}
        </form>
      )}

      {galat && (
        <p role="alert" className="mt-3 text-[11px] font-semibold text-coral">
          {galat}
        </p>
      )}
      {info && (
        <p role="status" className="mt-3 text-[11px] font-semibold text-emerald-700">
          {info}
        </p>
      )}
    </div>
  );
}

function TarikPengajuan({ kunci, onSelesai }: { kunci: { nomor: string; kode: string }; onSelesai: (d: PengajuanPublik) => void }) {
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function tarik() {
    setSibuk(true);
    setGalat(null);
    try {
      onSelesai(await tarikPengajuan(kunci.kode, kunci.nomor));
    } catch (e) {
      setGalat(e instanceof ApiError && e.status === 422 ? (e.field('nomor_pengajuan') ?? e.message) : pesanGalat(e));
      setSibuk(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center sm:justify-between sm:p-8">
      <div>
        <h4 className="font-display text-base font-bold text-ink">Tidak jadi mengadopsi?</h4>
        <p className="mt-0.5 text-xs text-ink-muted">Anda dapat menarik pengajuan kapan saja selama belum diputuskan. Kucingnya kembali tersedia untuk pengaju lain.</p>
      </div>
      {konfirmasi ? (
        <div className="flex flex-shrink-0 flex-col gap-2 sm:items-end">
          <p className="text-xs font-bold text-coral">Tarik pengajuan ini? Tindakan ini tidak dapat dibatalkan.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setKonfirmasi(false)} disabled={sibuk} className="rounded-xl border border-line bg-white px-4 py-2 text-xs font-bold text-ink transition hover:bg-cream disabled:opacity-50">
              Batal
            </button>
            <button type="button" onClick={tarik} disabled={sibuk} className="rounded-xl bg-coral px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50">
              {sibuk ? 'Menarik…' : 'Ya, Tarik Pengajuan'}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setKonfirmasi(true)} className="flex-shrink-0 rounded-xl border border-coral/40 bg-white px-4 py-2 text-xs font-bold text-coral transition hover:bg-coral-light">
          Tarik Pengajuan
        </button>
      )}
      {galat && (
        <p role="alert" className="text-[11px] font-semibold text-coral sm:basis-full">
          {galat}
        </p>
      )}
    </div>
  );
}
