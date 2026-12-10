'use client';

import { Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { hariIniWib } from '@/features/kucing-admin/helpers';
import { ukuranFoto } from '@/features/kucing-admin/helpers';
import { tanggalPanjang } from '@/lib/format';
import { catatSerahTerima, kirimUlangAktivasi, unggahBerkasSerahTerima } from '../aksi';
import type { EfekSerahTerima, SerahTerima } from '../types';
import { TombolBerkas } from './tombol-berkas';

const MAKS = 5 * 1024 * 1024;
const TIPE_DOKUMEN = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp'];

function periksa(berkas: File | null, tipe: string[], nama: string): string | null {
  if (!berkas) return null;
  if (!tipe.includes(berkas.type)) return `Format ${nama} tidak diizinkan (${tipe.includes('application/pdf') ? 'PDF, JPG, PNG, atau WebP' : 'JPG, PNG, atau WebP'}).`;
  if (berkas.size > MAKS) return `${nama} ${ukuranFoto(berkas.size)}, melebihi batas 5 MB.`;
  return null;
}

function PilihBerkas({ id, label, accept, berkas, onUbah, galat }: { id: string; label: string; accept: string; berkas: File | null; onUbah: (f: File | null) => void; galat?: string | null }) {
  return (
    <Medan id={id} label={label} galat={galat ?? undefined} petunjuk={berkas ? `${berkas.name} (${ukuranFoto(berkas.size)})` : 'Opsional, maksimal 5 MB. Dapat diunggah belakangan.'}>
      {(k, i) => <input id={i} type="file" accept={accept} onChange={(e) => onUbah(e.target.files?.[0] ?? null)} className={`${k} file:mr-3 file:rounded-lg file:border-0 file:bg-magenta-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-magenta`} />}
    </Medan>
  );
}

/** Catat serah terima: tindakan besar (membuat akun adopter, mengubah status kucing, menutup pengajuan lain), jadi ada konfirmasi. */
export function FormSerahTerima({ idPengajuan, namaKucing, namaPemohon }: { idPengajuan: number; namaKucing: string; namaPemohon: string }) {
  const router = useRouter();
  const [tanggal, setTanggal] = useState(hariIniWib());
  const [dokumen, setDokumen] = useState<File | null>(null);
  const [foto, setFoto] = useState<File | null>(null);
  const [konfirmasi, setKonfirmasi] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [efek, setEfek] = useState<EfekSerahTerima | null>(null);

  const galatDokumen = periksa(dokumen, TIPE_DOKUMEN, 'Dokumen perjanjian') ?? galat?.field('dokumen_perjanjian');
  const galatFoto = periksa(foto, TIPE_FOTO, 'Foto serah terima') ?? galat?.field('foto_serah_terima');
  const berkasSalah = !!periksa(dokumen, TIPE_DOKUMEN, 'Dokumen perjanjian') || !!periksa(foto, TIPE_FOTO, 'Foto serah terima');

  async function kirim() {
    setMemuat(true);
    setGalat(null);
    setUmum(null);
    try {
      const res = await catatSerahTerima(idPengajuan, tanggal, dokumen, foto);
      setEfek(res.data.efek);
      setKonfirmasi(false);   // refresh ditunda sampai ringkasan ditutup: status SELESAI melepas formulir ini
    } catch (er) {
      setKonfirmasi(false);
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(er.field('status') ?? (Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message));
      } else setUmum('Serah terima gagal dicatat. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  if (efek) {
    return (
      <div className="flex flex-col gap-3">
        <KotakSukses>
          Serah terima dicatat. Kucing kini berstatus {efek.status_kucing}. Akun adopter {efek.akun_adopter === 'dibuat' ? 'dibuat baru' : 'sudah ada'}
          {efek.menunggu_aktivasi ? ' dan menunggu aktivasi (tautan dikirim lewat WhatsApp dan email)' : ''}.
          {efek.pengajuan_lain_ditutup > 0 ? ` ${efek.pengajuan_lain_ditutup} pengajuan lain untuk kucing ini ditolak otomatis.` : ''}
        </KotakSukses>
        <div><Tombol type="button" varian="garis" onClick={() => router.refresh()}>Lanjut ke Berkas Serah Terima</Tombol></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 max-w-xs">
          <Medan id="tgl-serah" label="Tanggal serah terima" galat={galat?.field('tanggal_serah_terima')} petunjuk="Tanggal kucing diserahkan, bukan tanggal pencatatan.">
            {(k, id) => <input id={id} type="date" required value={tanggal} max={hariIniWib()} min="2020-01-01" onChange={(e) => setTanggal(e.target.value)} className={k} />}
          </Medan>
        </div>
        <PilihBerkas id="berkas-dokumen" label="Dokumen perjanjian (BAST)" accept="application/pdf,image/jpeg,image/png,image/webp" berkas={dokumen} onUbah={setDokumen} galat={galatDokumen} />
        <PilihBerkas id="berkas-foto" label="Foto serah terima" accept="image/jpeg,image/png,image/webp" berkas={foto} onUbah={setFoto} galat={galatFoto} />
      </div>

      {umum && <KotakGalat>{umum}</KotakGalat>}

      {konfirmasi ? (
        <div role="alertdialog" aria-label="Konfirmasi serah terima" className="rounded-2xl border border-line bg-cream/60 p-4">
          <p className="text-xs text-ink-light">
            Catat serah terima <strong>{namaKucing}</strong> kepada <strong>{namaPemohon}</strong> pada {tanggalPanjang(tanggal)}? Kucing menjadi Diadopsi, akun adopter dibuat dan tautan aktivasi dikirim,
            serta pengajuan lain yang masih menunggu untuk kucing ini ditolak. Tindakan ini tidak dapat dibatalkan.
          </p>
          <div className="mt-3 flex gap-2">
            <Tombol type="button" memuat={memuat} onClick={kirim}>Ya, Catat Serah Terima</Tombol>
            <Tombol type="button" varian="garis" onClick={() => setKonfirmasi(false)}>Batal</Tombol>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <Tombol type="button" ikon={Send} disabled={!tanggal || berkasSalah} onClick={() => setKonfirmasi(true)}>Catat Serah Terima</Tombol>
        </div>
      )}
    </div>
  );
}

/** Setelah serah terima tercatat: berkas, lembar BAST, unggah susulan, dan kirim ulang aktivasi akun. */
export function PanelSerahTerima({ st }: { st: SerahTerima }) {
  const router = useRouter();
  const [memuat, setMemuat] = useState<string | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  const menunggu = st.adopter?.akun?.status_akun === 'menunggu_aktivasi';

  async function unggah(jenis: 'dokumen_perjanjian' | 'foto_serah_terima', file: File | null) {
    if (!file) return;
    const salah = periksa(file, jenis === 'dokumen_perjanjian' ? TIPE_DOKUMEN : TIPE_FOTO, jenis === 'dokumen_perjanjian' ? 'Dokumen perjanjian' : 'Foto serah terima');
    if (salah) {
      setGalat(salah);
      return;
    }
    setMemuat(jenis);
    setGalat(null);
    setPesan(null);
    try {
      await unggahBerkasSerahTerima(st.id_serah_terima, jenis, file);
      setPesan('Berkas tersimpan.');
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? (e.field('berkas') ?? e.message) : 'Berkas gagal diunggah.');
    } finally {
      setMemuat(null);
    }
  }

  async function aktivasi() {
    setMemuat('aktivasi');
    setGalat(null);
    setPesan(null);
    try {
      const res = await kirimUlangAktivasi(st.id_pengajuan);
      setPesan(res.message ?? 'Tautan aktivasi dikirim ulang.');
    } catch (e) {
      setGalat(e instanceof ApiError ? (e.field('status') ?? e.message) : 'Tautan gagal dikirim ulang.');
    } finally {
      setMemuat(null);
    }
  }

  const baris = (jenis: 'dokumen_perjanjian' | 'foto_serah_terima', label: string) => {
    const b = st.berkas[jenis];
    return (
      <li key={jenis} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-cream/40 p-3">
        <span className="text-xs font-bold text-ink">{label}</span>
        <span className="flex flex-wrap items-center gap-2">
          {b.ada ? <TombolBerkas path={`admin/serah-terima/${st.id_serah_terima}/berkas/${jenis}`} label="Lihat" ikon={jenis === 'dokumen_perjanjian' ? 'dokumen' : 'gambar'} /> : <span className="text-[11px] text-ink-muted">Belum diunggah</span>}
          <label className="cursor-pointer rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta">
            {memuat === jenis ? 'Mengunggah' : b.ada ? 'Ganti' : 'Unggah'}
            <input type="file" className="sr-only" disabled={memuat !== null} accept={jenis === 'dokumen_perjanjian' ? 'application/pdf,image/jpeg,image/png,image/webp' : 'image/jpeg,image/png,image/webp'} onChange={(e) => { void unggah(jenis, e.target.files?.[0] ?? null); e.target.value = ''; }} />
          </label>
        </span>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-ink-light">
        Kucing diserahkan pada <strong>{tanggalPanjang(st.tanggal_serah_terima)}</strong>.
        {st.adopter?.akun && <> Akun adopter: {st.adopter.akun.email} ({menunggu ? 'menunggu aktivasi' : st.adopter.akun.status_akun}).</>}
      </p>
      <ul className="flex flex-col gap-2.5">
        {baris('dokumen_perjanjian', 'Dokumen perjanjian (BAST)')}
        {baris('foto_serah_terima', 'Foto serah terima')}
      </ul>
      <div className="flex flex-wrap items-start gap-2">
        <TombolBerkas path={`admin/serah-terima/${st.id_serah_terima}/bast`} label="Cetak Lembar BAST" ikon="cetak" />
        {menunggu && <Tombol type="button" varian="garis" ikon={Send} memuat={memuat === 'aktivasi'} onClick={aktivasi}>Kirim Ulang Tautan Aktivasi</Tombol>}
      </div>
      {galat && <KotakGalat>{galat}</KotakGalat>}
      {pesan && <KotakSukses>{pesan}</KotakSukses>}
    </div>
  );
}
