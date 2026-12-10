'use client';

import { Send, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { KotakGalat, KotakSukses, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { wajibCatatan } from '@/features/pasca-adopsi/helpers';
import type { Kondisi } from '@/features/pasca-adopsi/types';
import { kirimLaporan } from '../aksi';
import { PILIHAN_KONDISI } from '../helpers';
import { PilihFoto } from './pilih-foto';
import { MAKS_CATATAN, type AdopsiSaya } from '../types';

interface Props {
  adopsi: AdopsiSaya;
  tutup: () => void;
}

/** Pesan umum untuk galat yang bukan milik satu field (batas harian, jaringan, dll.). */
function pesanUmum(e: unknown): string {
  if (e instanceof ApiError) {
    if (e.status === 429) return 'Batas pengiriman hari ini (10 laporan) sudah tercapai. Coba lagi besok.';
    if (e.status === 404) return 'Adopsi ini tidak ditemukan pada akun Anda.';
    if (e.status === 413) return 'Ukuran seluruh foto terlalu besar. Kurangi jumlah atau ukuran foto.';
    if (e.status === 0) return e.message;
    return Object.keys(e.errors).length ? 'Periksa isian yang ditandai.' : e.message;
  }
  return 'Kabar gagal dikirim. Coba lagi.';
}

/** Modal "Kirim Kabar Kondisi". Dipasang hanya saat terbuka, jadi isiannya selalu mulai dari awal. */
export function DialogLaporan({ adopsi, tutup }: Props) {
  const router = useRouter();
  const [kondisi, setKondisi] = useState<Kondisi>('Sehat');
  const [catatan, setCatatan] = useState('');
  const [foto, setFoto] = useState<File[]>([]);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const judul = useRef<HTMLHeadingElement>(null);
  const sibuk = useRef(false);

  useEffect(() => {
    judul.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && !sibuk.current && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [tutup]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (sibuk.current) return;
    setGalat(null);
    setUmum(null);
    if (wajibCatatan(kondisi) && !catatan.trim()) {
      setUmum('Periksa isian yang ditandai.');
      setGalat(new ApiError(422, 'Periksa isian.', { catatan: ['Jelaskan kondisinya di catatan bila kucing tidak dalam keadaan sehat.'] }));
      return;
    }
    sibuk.current = true;
    setMemuat(true);
    try {
      const res = await kirimLaporan(adopsi.id_serah_terima, { status_kondisi: kondisi, catatan, foto });
      setBerhasil(res.message ?? 'Terima kasih! Kabar Anda sudah kami terima.');
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) setGalat(er);
      setUmum(pesanUmum(er));
    } finally {
      sibuk.current = false;
      setMemuat(false);
    }
  }

  const { kucing } = adopsi;
  const wajib = wajibCatatan(kondisi);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="judul-laporan">
      <div className="my-auto flex w-full max-w-lg flex-col rounded-3xl border border-line bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h3 id="judul-laporan" ref={judul} tabIndex={-1} className="font-display text-lg font-bold text-ink outline-none">Kirim Kabar {kucing.nama_kucing}</h3>
            <p className="text-[11px] text-ink-muted">Dikirim sebagai laporan tanggal {tanggalPanjang(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date()))}. Pengurus meninjau dan mencatatnya ke riwayat resmi.</p>
          </div>
          <button type="button" onClick={tutup} disabled={memuat} aria-label="Tutup" className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink disabled:opacity-60">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {berhasil ? (
          <div className="flex flex-col gap-4 p-6">
            <KotakSukses>{berhasil}</KotakSukses>
            <p className="text-xs leading-relaxed text-ink-light">Kabar ini muncul di daftar &ldquo;Kabar yang Anda kirim&rdquo; dengan status <strong>Menunggu</strong> sampai pengurus meninjaunya.</p>
            <div className="flex justify-end border-t border-line pt-4">
              <Tombol type="button" onClick={tutup}>Selesai</Tombol>
            </div>
          </div>
        ) : (
          <form onSubmit={kirim} noValidate className="flex flex-col gap-4 p-6">
            <fieldset className="flex flex-col gap-2" aria-describedby={galat?.field('status_kondisi') ? 'galat-kondisi' : undefined}>
              <legend className="mb-1.5 text-xs font-bold text-ink">Bagaimana kondisi {kucing.nama_kucing} sekarang? <span className="text-coral">*</span></legend>
              {PILIHAN_KONDISI.map((p) => (
                <label key={p.nilai} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-xs transition ${kondisi === p.nilai ? 'border-magenta bg-magenta/5' : 'border-line hover:bg-cream/50'}`}>
                  <input type="radio" name="kondisi" value={p.nilai} checked={kondisi === p.nilai} onChange={() => setKondisi(p.nilai)} className="mt-0.5 h-4 w-4 accent-magenta" />
                  <span>
                    <strong className="block font-semibold text-ink">{p.judul}</strong>
                    <span className="text-[11px] text-ink-muted">{p.ket}</span>
                  </span>
                </label>
              ))}
              {galat?.field('status_kondisi') && <p id="galat-kondisi" role="alert" className="text-[11px] font-semibold text-coral">{galat.field('status_kondisi')}</p>}
            </fieldset>

            <Medan
              id="catatan-laporan"
              label={wajib ? 'Ceritakan kondisinya (wajib)' : 'Catatan (opsional)'}
              galat={galat?.field('catatan')}
              petunjuk={wajib ? 'Jelaskan gejala atau keadaannya dan tindakan yang sudah dilakukan.' : 'Mis. nafsu makan baik, sudah akrab dengan penghuni rumah, rutin ke dokter hewan.'}
            >
              {(k, id) => (
                <>
                  <textarea id={id} rows={4} maxLength={MAKS_CATATAN} value={catatan} onChange={(e) => setCatatan(e.target.value)} aria-describedby={galat?.field('catatan') ? `${id}-galat` : undefined} aria-invalid={galat?.field('catatan') ? true : undefined} className={k} />
                  <span className="mt-1 block text-right text-[11px] tabular-nums text-ink-muted">{catatan.length}/{MAKS_CATATAN}</span>
                </>
              )}
            </Medan>

            <PilihFoto
              foto={foto}
              onUbah={setFoto}
              disabled={memuat}
              galat={foto.map((_, i) => galat?.field(`foto.${i}`))}
              umum={galat?.field('foto')}
            />

            {kondisi === 'Meninggal' && (
              <p role="note" className="rounded-xl border border-sun/40 bg-sun-light px-3.5 py-2.5 text-xs font-semibold text-ink">
                Bila pengurus mencatat kabar ini, pemantauan adopsi berakhir dan laporan baru tidak diterima lagi. Turut berduka cita.
              </p>
            )}
            {umum && <KotakGalat>{umum}</KotakGalat>}

            <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
              <button type="button" onClick={tutup} disabled={memuat} className="rounded-xl border border-line px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-cream disabled:opacity-60">Batal</button>
              <Tombol type="submit" ikon={Send} memuat={memuat}>Kirim Kabar</Tombol>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
