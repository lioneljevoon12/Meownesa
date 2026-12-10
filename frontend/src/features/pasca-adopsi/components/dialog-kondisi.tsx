'use client';

import { Save, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { hariIniWib } from '@/features/kucing-admin/helpers';
import { catatKondisi, ubahKondisi } from '../aksi';
import { wajibCatatan } from '../helpers';
import { KONDISI, type CatatanKondisi, type Kondisi, type PilihanAdopsi } from '../types';

interface Props {
  /** Adopsi yang sudah dipilih (dari baris tabel atau halaman riwayat); null = pilih dulu dari daftar. */
  tetap: { id_serah_terima: number; judul: string; sejak: string } | null;
  pilihan: PilihanAdopsi[];
  /** Mengubah catatan yang ada (PUT) bila diisi; selain itu menambah catatan baru. */
  ubah?: CatatanKondisi;
  tutup: () => void;
}

/** Modal "Catat Follow-Up" (mengikuti prototipe). Dipasang hanya saat terbuka, jadi isiannya selalu mulai dari awal. */
export function DialogKondisi({ tetap, pilihan, ubah, tutup }: Props) {
  const router = useRouter();
  const [dipilih, setDipilih] = useState<number | ''>(tetap?.id_serah_terima ?? '');
  const [cari, setCari] = useState('');
  const [tanggal, setTanggal] = useState(ubah?.tanggal_update ?? hariIniWib());
  const [kondisi, setKondisi] = useState<Kondisi>(ubah?.status_kondisi ?? 'Sehat');
  const [catatan, setCatatan] = useState(ubah?.catatan ?? '');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const judul = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    judul.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [tutup]);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return q ? pilihan.filter((p) => `${p.nama_kucing} ${p.kode_kucing} ${p.nama_adopter}`.toLowerCase().includes(q)) : pilihan;
  }, [cari, pilihan]);

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    setUmum(null);
    if (!ubah && dipilih === '') {
      setUmum('Pilih kucing dan adopternya dulu.');
      return;
    }
    setMemuat(true);
    try {
      const isian = { tanggal_update: tanggal, status_kondisi: kondisi, catatan };
      if (ubah) await ubahKondisi(ubah.id_pasca_adopsi, isian);
      else await catatKondisi(Number(dipilih), isian);
      tutup();
      router.refresh();
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(er.field('id_serah_terima') ?? (Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message));
      } else setUmum('Catatan gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="judul-kondisi">
      <div className="my-auto flex w-full max-w-lg flex-col rounded-3xl border border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h3 id="judul-kondisi" ref={judul} tabIndex={-1} className="font-display text-lg font-bold text-ink outline-none">
              {ubah ? 'Ubah Catatan Follow-Up' : 'Catat Follow-Up'}
            </h3>
            <p className="text-[11px] text-ink-muted">Kabar kondisi anabul dari adopter (via WhatsApp atau CP), dicatat oleh admin</p>
          </div>
          <button type="button" onClick={tutup} aria-label="Tutup" className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <form onSubmit={kirim} noValidate className="flex flex-col gap-4 p-6">
          {tetap || ubah ? (
            <div className="rounded-xl border border-line bg-cream/40 px-3.5 py-2.5 text-xs">
              <span className="block font-bold text-ink">{tetap?.judul ?? `Catatan kondisi tanggal ${tanggalPanjang(ubah!.tanggal_update)}`}</span>
              {tetap ? <span className="text-ink-muted">Serah terima {tetap.sejak}</span> : <span className="text-ink-muted">Koreksi tanggal, kondisi, atau catatan</span>}
            </div>
          ) : (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-xs font-bold text-ink">Anabul dan adopter <span className="text-coral">*</span></legend>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-magenta"><Search className="h-4 w-4" aria-hidden /></span>
                <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari kucing atau adopter" placeholder="Cari nama kucing, kode, atau adopter" className="w-full rounded-xl border border-line bg-cream/30 py-2 pl-9 pr-3 text-xs focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20" />
              </div>
              <ul className="max-h-48 divide-y divide-line/60 overflow-y-auto rounded-xl border border-line bg-white">
                {tampil.length === 0 && <li className="p-3 text-xs text-ink-muted">Tidak ada adopsi yang cocok.</li>}
                {tampil.map((p) => (
                  <li key={p.id_serah_terima}>
                    <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 text-xs transition hover:bg-cream/50">
                      <input type="radio" name="adopsi" checked={dipilih === p.id_serah_terima} onChange={() => setDipilih(p.id_serah_terima)} className="h-4 w-4 accent-magenta" />
                      <span className="min-w-0">
                        <strong className="block truncate font-semibold text-ink">{p.nama_kucing} <span className="font-mono text-[11px] font-normal text-ink-muted">{p.kode_kucing}</span></strong>
                        <span className="text-[11px] text-ink-muted">Adopter: {p.nama_adopter}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Medan id="tanggal-kondisi" label="Tanggal update" galat={galat?.field('tanggal_update')}>
              {(k, id) => <input id={id} type="date" value={tanggal} max={hariIniWib()} onChange={(e) => setTanggal(e.target.value)} className={k} />}
            </Medan>
            <Medan id="kondisi" label="Kondisi kucing" galat={galat?.field('status_kondisi')}>
              {(k, id) => (
                <select id={id} value={kondisi} onChange={(e) => setKondisi(e.target.value as Kondisi)} className={k}>
                  {KONDISI.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            </Medan>
          </div>

          <Medan
            id="catatan-kondisi"
            label={wajibCatatan(kondisi) ? 'Catatan hasil follow-up (wajib)' : 'Catatan hasil follow-up'}
            galat={galat?.field('catatan')}
            petunjuk={wajibCatatan(kondisi) ? 'Jelaskan kondisinya dan tindakan yang diambil.' : 'Mis. adopter mengirim foto, nafsu makan baik, sudah akrab dengan penghuni rumah.'}
          >
            {(k, id) => <textarea id={id} rows={4} maxLength={2000} value={catatan} onChange={(e) => setCatatan(e.target.value)} className={k} />}
          </Medan>

          {kondisi === 'Meninggal' && (
            <p role="note" className="rounded-xl border border-sun/40 bg-sun-light px-3.5 py-2.5 text-xs font-semibold text-ink">
              Mencatat Meninggal mengakhiri pemantauan adopsi ini. Bila salah catat, ubah atau hapus catatan itu dari riwayat.
            </p>
          )}
          {umum && <KotakGalat>{umum}</KotakGalat>}

          <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
            <button type="button" onClick={tutup} className="rounded-xl border border-line px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-cream">Batal</button>
            <Tombol type="submit" ikon={Save} memuat={memuat}>{ubah ? 'Simpan Perubahan' : 'Simpan Update'}</Tombol>
          </div>
        </form>
      </div>
    </div>
  );
}
