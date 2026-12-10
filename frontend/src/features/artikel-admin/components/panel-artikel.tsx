'use client';

import { BookOpen, ExternalLink, FileText, Images, Pencil, PenTool, Star, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { KotakGalat } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { tanggalPanjang } from '@/lib/format';
import { ringkasanBersih, warnaKategori } from '@/features/artikel/helpers';
import { hapusArtikel, ubahArtikel } from '../aksi';
import { KELAS_STATUS, NAMA_STATUS } from '../helpers';
import type { ArtikelAdmin } from '../types';
import { EditorArtikel } from './editor-artikel';

interface Props {
  daftar: ArtikelAdmin[];
  /** Ringkasan dan filter, dirender server, disisipkan di antara banner dan tabel. */
  tengah?: React.ReactNode;
  /** Pengganti tabel saat tidak ada baris. */
  kosong?: React.ReactNode;
  /** Paginasi. */
  bawah?: React.ReactNode;
}

const tombolKecil = 'rounded-lg border border-line px-2.5 py-1.5 text-[11px] font-bold text-ink transition hover:bg-cream disabled:opacity-60';

/** Banner, tombol tulis, dan tabel artikel (prototipe cms.html). Editor dibuka sebagai modal. */
export function PanelArtikel({ daftar, tengah, kosong, bawah }: Props) {
  const router = useRouter();
  const [editor, setEditor] = useState<{ id: number | null } | null>(null);
  const [hapusId, setHapusId] = useState<number | null>(null);
  const [sibuk, setSibuk] = useState<number | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const tutup = useCallback(() => setEditor(null), []);

  async function jalankan(id: number, kerja: () => Promise<unknown>, pesan: string) {
    setSibuk(id);
    setGalat(null);
    try {
      await kerja();
      setHapusId(null);
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? (Object.values(e.errors)[0]?.[0] ?? e.message) : pesan);
    } finally {
      setSibuk(null);
    }
  }

  return (
    <>
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-6 shadow-card md:flex-row md:items-center">
        <div>
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
            <BookOpen className="h-3.5 w-3.5" aria-hidden />
            Pusat Publikasi dan Kampanye Edukasi
          </span>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Manajemen Artikel dan Berita Kampus</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">Kelola artikel edukasi satwa, atur status tayang, dan pilih artikel utama (headline) untuk beranda.</p>
        </div>
        <button type="button" onClick={() => setEditor({ id: null })} className="inline-flex items-center justify-center gap-2 rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta/40">
          <PenTool className="h-4 w-4" aria-hidden />
          Tulis Artikel Baru
        </button>
      </section>

      {tengah}
      {galat && <KotakGalat>{galat}</KotakGalat>}

      {daftar.length === 0 ? (
        kosong
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] border-collapse text-left">
              <caption className="sr-only">Daftar artikel, yang terakhir diubah di atas</caption>
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-wider text-ink">
                  <th scope="col" className="px-4 py-3.5">Artikel dan cuplikan</th>
                  <th scope="col" className="px-4 py-3.5">Kategori</th>
                  <th scope="col" className="px-4 py-3.5">Tanggal</th>
                  <th scope="col" className="px-4 py-3.5">Penulis</th>
                  <th scope="col" className="px-4 py-3.5 text-center">Galeri</th>
                  <th scope="col" className="px-4 py-3.5">Status</th>
                  <th scope="col" className="px-4 py-3.5 text-right"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {daftar.map((a) => {
                  const terbit = a.status_publikasi === 'PUBLISHED';
                  const tanggal = a.tanggal_diterbitkan ?? a.tanggal_dibuat;
                  const ringkas = ringkasanBersih(a.ringkasan);
                  return (
                    <tr key={a.id_artikel} className="transition hover:bg-cream/40">
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-3">
                          {a.thumbnail_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={a.thumbnail_url} alt="" loading="lazy" className="h-12 w-16 flex-shrink-0 rounded-lg border border-line bg-cream-dark object-cover" />
                          ) : (
                            <div className="flex h-12 w-16 flex-shrink-0 items-center justify-center rounded-lg border border-line bg-cream-dark text-ink-muted"><FileText className="h-5 w-5" aria-hidden /></div>
                          )}
                          <div className="min-w-0 max-w-sm">
                            <strong className="line-clamp-2 text-xs font-bold text-ink">
                              {a.is_featured && <Star className="mr-1 inline h-3.5 w-3.5 -translate-y-px fill-sun text-sun-dark" aria-label="Artikel utama" />}
                              {a.judul}
                            </strong>
                            {ringkas && <span className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">{ringkas}</span>}
                            {a.is_pinned && <span className="mt-1 inline-block rounded border border-line bg-cream px-1.5 py-0.5 text-[10px] font-bold text-ink-light">Disematkan</span>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">{a.kategori && <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${warnaKategori(a.kategori)}`}>{a.kategori}</span>}</td>
                      <td className="px-4 py-3.5">
                        <span className="block font-semibold text-ink">{tanggal ? tanggalPanjang(tanggal) : '-'}</span>
                        <span className="text-[11px] text-ink-muted">{a.tanggal_diterbitkan ? 'Terbit' : 'Dibuat'}</span>
                      </td>
                      <td className="px-4 py-3.5 text-ink-light">{a.nama_penulis ?? a.penulis?.nama ?? 'Tidak tercatat'}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 rounded-md border border-line bg-cream px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-ink" title={`${a.jumlah_foto} foto di galeri`}>
                          <Images className="h-3 w-3 text-magenta" aria-hidden /> {a.jumlah_foto}
                        </span>
                      </td>
                      <td className="px-4 py-3.5"><span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${KELAS_STATUS[a.status_publikasi]}`}>{NAMA_STATUS[a.status_publikasi]}</span></td>
                      <td className="px-4 py-3.5">
                        {hapusId === a.id_artikel ? (
                          <span className="flex items-center justify-end gap-2 text-[11px] font-bold">
                            <span className="text-ink-muted">Hapus permanen?</span>
                            <button type="button" disabled={sibuk === a.id_artikel} onClick={() => jalankan(a.id_artikel, () => hapusArtikel(a.id_artikel), 'Artikel gagal dihapus.')} className="rounded-md bg-coral px-2.5 py-1.5 text-white disabled:opacity-60">Hapus</button>
                            <button type="button" onClick={() => setHapusId(null)} className="text-ink-muted">Batal</button>
                          </span>
                        ) : (
                          <span className="flex flex-wrap items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={sibuk === a.id_artikel}
                              onClick={() => jalankan(a.id_artikel, () => ubahArtikel(a.id_artikel, { status_publikasi: terbit ? 'ARCHIVED' : 'PUBLISHED' }), 'Status gagal diubah.')}
                              className={tombolKecil}
                            >
                              {terbit ? 'Arsipkan' : a.status_publikasi === 'ARCHIVED' ? 'Terbitkan ulang' : 'Terbitkan'}
                            </button>
                            {terbit && (
                              <Link href={`/artikel/${a.slug}`} target="_blank" aria-label={`Lihat ${a.judul} di web`} className="rounded-md p-1.5 text-ink-muted hover:bg-cream hover:text-ink"><ExternalLink className="h-3.5 w-3.5" aria-hidden /></Link>
                            )}
                            <button type="button" onClick={() => setEditor({ id: a.id_artikel })} aria-label={`Ubah ${a.judul}`} className="rounded-md p-1.5 text-magenta hover:bg-magenta-50"><Pencil className="h-3.5 w-3.5" aria-hidden /></button>
                            <button type="button" onClick={() => setHapusId(a.id_artikel)} aria-label={`Hapus ${a.judul}`} className="rounded-md p-1.5 text-coral hover:bg-coral-light"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {bawah}
      {editor && <EditorArtikel id={editor.id} tutup={tutup} />}
    </>
  );
}
