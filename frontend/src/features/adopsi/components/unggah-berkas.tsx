'use client';

import { Camera, FileBadge, FileCheck, FileText, Image as ImageIcon, Trash2, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { ACCEPT_GAMBAR, ACCEPT_GAMBAR_PDF, MAKS_FOTO_RUMAH, MIN_FOTO_RUMAH, periksaBerkas, ukuranBerkas } from '../berkas';

/** Pratinjau lokal sebuah gambar; URL sementara dilepas saat komponen dibuang. */
function useUrlSementara(file: File) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return url;
}

function adaSama(daftar: File[], f: File) {
  return daftar.some((x) => x.name === f.name && x.size === f.size && x.lastModified === f.lastModified);
}

interface KtpProps {
  file: File | null;
  onUbah: (f: File | null) => void;
  galat?: string;
}

/** KTP / KTM: satu berkas JPG, PNG, WebP, atau PDF (maks. 5 MB). */
export function UnggahKtp({ file, onUbah, galat }: KtpProps) {
  const id = useId();
  const [galatLokal, setGalatLokal] = useState<string | null>(null);
  const [seret, setSeret] = useState(false);

  function terima(f: File | undefined) {
    if (!f) return;
    const masalah = periksaBerkas(f);
    setGalatLokal(masalah);
    if (!masalah) onUbah(f);
  }

  const pesan = galatLokal ?? galat;
  const pdf = file?.type === 'application/pdf';

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink">
        <label htmlFor={id}>
          Upload Foto KTP / KTM Mahasiswa <span className="text-coral">*</span>
        </label>
        <span className="text-[11px] font-normal text-ink-muted">Format: JPG, PNG, WebP, atau PDF (Maks. 5MB)</span>
      </div>

      <div className={`rounded-2xl border-2 border-dashed bg-cream/30 p-4 text-center transition ${pesan ? 'border-coral' : seret ? 'border-magenta' : 'border-line hover:border-magenta'}`}
        onDragOver={(e) => {
          e.preventDefault();
          setSeret(true);
        }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSeret(false);
          terima(e.dataTransfer.files[0]);
        }}
      >
        <input
          id={id}
          type="file"
          accept={ACCEPT_GAMBAR_PDF}
          className="peer sr-only"
          onChange={(e) => {
            terima(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        {file ? (
          <div className="flex items-center justify-between rounded-xl border border-line bg-white p-3 shadow-sm">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-magenta/10 text-magenta">
                {pdf ? <FileText className="h-4 w-4" aria-hidden /> : <ImageIcon className="h-4 w-4" aria-hidden />}
              </div>
              <div className="min-w-0 text-left">
                <span className="block truncate text-xs font-bold text-ink">{file.name}</span>
                <span className="text-[10px] text-ink-muted">
                  {ukuranBerkas(file.size)} • {pdf ? 'Dokumen PDF' : 'Gambar KTP/KTM'}
                </span>
              </div>
            </div>
            <button type="button" onClick={() => onUbah(null)} title="Hapus berkas" aria-label="Hapus berkas KTP" className="rounded-lg p-1.5 text-ink-muted transition hover:bg-coral-light hover:text-coral">
              <Trash2 className="h-4 w-4" aria-hidden />
            </button>
          </div>
        ) : (
          <label htmlFor={id} className="group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl py-2 peer-focus-visible:ring-2 peer-focus-visible:ring-magenta">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-magenta-50 text-magenta transition group-hover:scale-110">
              <FileBadge className="h-5 w-5" aria-hidden />
            </div>
            <p className="text-xs font-bold text-ink transition group-hover:text-magenta">Pilih file KTP / KTM atau Drag &amp; Drop di sini</p>
            <span className="text-[10px] text-ink-muted">Digunakan untuk verifikasi keaslian identitas calon adopter</span>
          </label>
        )}
      </div>
      {pesan && (
        <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">
          {pesan}
        </p>
      )}
    </div>
  );
}

function Mini({ file, indeks, onHapus }: { file: File; indeks: number; onHapus: () => void }) {
  const url = useUrlSementara(file);
  return (
    <li className="group relative h-24 overflow-hidden rounded-xl border border-line bg-cream shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt={`Foto rumah ${indeks + 1}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-ink-muted"><FileCheck className="h-6 w-6" aria-hidden /></div>}
      <div className="absolute inset-0 flex items-center justify-center bg-ink/40 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100">
        <button type="button" onClick={onHapus} title="Hapus foto" aria-label={`Hapus foto rumah ${indeks + 1}`} className="rounded-full bg-coral p-1 text-white transition hover:bg-coral/80">
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
      <span className="absolute bottom-1 left-1 rounded bg-ink/75 px-1.5 text-[9px] font-bold text-white backdrop-blur-sm">Foto {indeks + 1}</span>
    </li>
  );
}

interface FotoProps {
  daftar: File[];
  onUbah: (f: File[]) => void;
  galat?: string;
}

/** Foto kondisi rumah: minimal 2, maksimal 4 (batas 5 lampiran per pengajuan dikurangi KTP). */
export function UnggahFotoRumah({ daftar, onUbah, galat }: FotoProps) {
  const id = useId();
  const [galatLokal, setGalatLokal] = useState<string | null>(null);
  const [seret, setSeret] = useState(false);
  const jumlah = daftar.length;
  const cukup = jumlah >= MIN_FOTO_RUMAH;

  function terima(files: FileList | File[]) {
    const baru = Array.from(files);
    if (!baru.length) return;
    const sisa = MAKS_FOTO_RUMAH - jumlah;
    if (sisa <= 0) {
      setGalatLokal(`Maksimal ${MAKS_FOTO_RUMAH} foto rumah yang dapat diunggah.`);
      return;
    }
    const diterima: File[] = [];
    const masalah: string[] = [];
    for (const f of baru) {
      const m = periksaBerkas(f, false);
      if (m) masalah.push(`${f.name}: ${m}`);
      else if (!adaSama(daftar, f) && !adaSama(diterima, f)) diterima.push(f);
    }
    if (diterima.length > sisa) masalah.push(`Hanya ${sisa} foto lagi yang muat; sisanya diabaikan.`);
    setGalatLokal(masalah.length ? masalah.join(' ') : null);
    if (diterima.length) onUbah([...daftar, ...diterima.slice(0, sisa)]);
  }

  const pesan = galatLokal ?? galat;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold text-ink">
        <label htmlFor={id}>
          Upload Foto Kondisi Asli Rumah (Galeri Hunian) <span className="text-coral">*</span>
        </label>
        <span
          className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${cukup ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-magenta/20 bg-magenta-50 text-magenta'}`}
        >
          {cukup ? `✓ ${jumlah} Foto Terlampir (Lengkap)` : `Min. ${MIN_FOTO_RUMAH} Foto, Maks. ${MAKS_FOTO_RUMAH} Foto (${jumlah}/${MIN_FOTO_RUMAH})`}
        </span>
      </div>
      <p className="mb-2.5 text-[11px] leading-relaxed text-ink-muted">
        Upload foto ruang keluarga/santai, area makan/litter box, dan halaman agar tim reviewer Jaga Satwa UNESA dapat mengetahui kondisi asli tempat tinggal.
      </p>

      <div
        className={`rounded-2xl border-2 border-dashed bg-cream/30 p-4 text-center transition ${pesan ? 'border-coral' : seret ? 'border-magenta' : 'border-line hover:border-magenta'}`}
        onDragOver={(e) => {
          e.preventDefault();
          setSeret(true);
        }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSeret(false);
          terima(e.dataTransfer.files);
        }}
      >
        <input
          id={id}
          type="file"
          accept={ACCEPT_GAMBAR}
          multiple
          className="peer sr-only"
          onChange={(e) => {
            if (e.target.files) terima(e.target.files);
            e.target.value = '';
          }}
        />
        <label htmlFor={id} className="group flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl py-1 peer-focus-visible:ring-2 peer-focus-visible:ring-magenta">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sun/20 text-sun-dark transition group-hover:scale-110">
            <Camera className="h-5 w-5" aria-hidden />
          </div>
          <p className="text-xs font-bold text-ink transition group-hover:text-magenta">Klik untuk Pilih / Tambah Foto Rumah</p>
          <span className="text-[10px] text-ink-muted">
            {jumlah} / {MAKS_FOTO_RUMAH} Foto Terpilih {cukup ? '(✓ Memenuhi syarat)' : `(Wajib minimal ${MIN_FOTO_RUMAH} foto)`}
          </span>
        </label>
      </div>

      {jumlah > 0 && (
        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {daftar.map((f, i) => (
            <Mini key={`${f.name}-${f.size}-${f.lastModified}`} file={f} indeks={i} onHapus={() => onUbah(daftar.filter((_, j) => j !== i))} />
          ))}
        </ul>
      )}
      {pesan && (
        <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">
          {pesan}
        </p>
      )}
    </div>
  );
}
