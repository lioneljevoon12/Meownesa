'use client';

import { Bold, ImagePlus, Italic, Link2, List, ListOrdered, Minus, Quote, Save, Trash2, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { Markdown } from '@/features/artikel/markdown';
import { periksaFoto, ukuranFoto } from '@/features/kucing-admin/helpers';
import { ambilArtikel, buatArtikel, hapusThumbnail, ubahArtikel, unggahThumbnail, type IsianArtikel } from '../aksi';
import { dariServer, lepasPratinjau, terapkanGaleri, type ItemGaleri } from '../galeri';
import { terapkanFormat, type FormatMd } from '../helpers';
import { KATEGORI_ARTIKEL, MAKS_ISI, MAKS_NAMA_PENULIS, STATUS_ARTIKEL, type ArtikelAdminDetail, type StatusArtikel } from '../types';
import { GaleriEditor } from './galeri-editor';

interface Props {
  /** id artikel yang diubah; null = artikel baru. */
  id: number | null;
  tutup: () => void;
}

const TOMBOL: { jenis: FormatMd; label: string; ikon?: typeof Bold; teks?: string }[] = [
  { jenis: 'h2', label: 'Judul bagian (H2)', teks: 'H2' },
  { jenis: 'h3', label: 'Sub judul (H3)', teks: 'H3' },
  { jenis: 'tebal', label: 'Tebal', ikon: Bold },
  { jenis: 'miring', label: 'Miring', ikon: Italic },
  { jenis: 'bullet', label: 'Daftar poin', ikon: List },
  { jenis: 'angka', label: 'Daftar angka', ikon: ListOrdered },
  { jenis: 'kutipan', label: 'Kutipan', ikon: Quote },
  { jenis: 'tautan', label: 'Tautan', ikon: Link2 },
  { jenis: 'garis', label: 'Garis pemisah', ikon: Minus },
];

const NAMA_STATUS_FORM: Record<StatusArtikel, string> = {
  PUBLISHED: 'Published (tayang di web)',
  DRAFT: 'Draft (simpan internal)',
  ARCHIVED: 'Diarsipkan (tidak tayang)',
};

/** Modal tulis/ubah artikel (prototipe cms.html). Isi ditulis sebagai Markdown; pratinjau memakai penyaji yang sama dengan halaman publik. */
export function EditorArtikel({ id, tutup }: Props) {
  const router = useRouter();
  const [idKini, setIdKini] = useState<number | null>(id);
  const [memuatData, setMemuatData] = useState(id !== null);
  const [galatMuat, setGalatMuat] = useState<string | null>(null);

  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState<string>(KATEGORI_ARTIKEL[0]);
  const [status, setStatus] = useState<StatusArtikel>('DRAFT');
  const [slug, setSlug] = useState('');
  const [penulis, setPenulis] = useState('');
  const [unggulan, setUnggulan] = useState(false);
  const [sematan, setSematan] = useState(false);
  const [isi, setIsi] = useState('');
  const [tab, setTab] = useState<'tulis' | 'pratinjau'>('tulis');

  const [thumbnailLama, setThumbnailLama] = useState<string | null>(null);
  const [hapusLama, setHapusLama] = useState(false);
  const [berkas, setBerkas] = useState<File | null>(null);
  const [galatBerkas, setGalatBerkas] = useState<string | null>(null);
  const pratinjauBerkas = useMemo(() => (berkas ? URL.createObjectURL(berkas) : null), [berkas]);

  const [galeri, setGaleri] = useState<ItemGaleri[]>([]);
  const [galeriDihapus, setGaleriDihapus] = useState<number[]>([]);
  const [galatGaleri, setGalatGaleri] = useState<string | null>(null);
  const galeriKini = useRef<ItemGaleri[]>([]);
  galeriKini.current = galeri;

  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const judulModal = useRef<HTMLHeadingElement>(null);
  const inputBerkas = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (pratinjauBerkas) URL.revokeObjectURL(pratinjauBerkas);
    },
    [pratinjauBerkas],
  );

  // Pratinjau foto baru adalah blob; lepaskan saat editor ditutup.
  useEffect(() => () => galeriKini.current.forEach(lepasPratinjau), []);

  const isikan = useCallback((a: ArtikelAdminDetail) => {
    setJudul(a.judul);
    setKategori(a.kategori ?? KATEGORI_ARTIKEL[0]);
    setStatus(a.status_publikasi);
    setSlug(a.slug);
    setPenulis(a.nama_penulis ?? '');
    setGaleri(dariServer(a.galeri));
    setGaleriDihapus([]);
    setUnggulan(a.is_featured);
    setSematan(a.is_pinned);
    setIsi(a.isi);
    setThumbnailLama(a.thumbnail_url);
    setHapusLama(false);
  }, []);

  useEffect(() => {
    if (id === null) return;
    let batal = false;
    ambilArtikel(id)
      .then((a) => {
        if (batal) return;
        isikan(a);
        setMemuatData(false);
      })
      .catch((e) => {
        if (batal) return;
        setGalatMuat(e instanceof ApiError ? e.message : 'Artikel gagal dimuat.');
        setMemuatData(false);
      });
    return () => {
      batal = true;
    };
  }, [id, isikan]);

  useEffect(() => {
    judulModal.current?.focus();
    const tombol = (e: KeyboardEvent) => e.key === 'Escape' && tutup();
    window.addEventListener('keydown', tombol);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tombol);
      document.body.style.overflow = overflow;
    };
  }, [tutup]);

  function format(jenis: FormatMd) {
    const el = area.current;
    if (!el) return;
    const h = terapkanFormat(isi, el.selectionStart, el.selectionEnd, jenis);
    setIsi(h.teks);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(h.mulai, h.akhir);
    });
  }

  function pilihBerkas(f: File | undefined) {
    if (!f) return;
    const m = periksaFoto(f);
    setGalatBerkas(m);
    if (!m) {
      setBerkas(f);
      setHapusLama(false);
    }
    if (inputBerkas.current) inputBerkas.current.value = '';
  }

  const terbit = status === 'PUBLISHED';

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    setGalat(null);
    setUmum(null);
    setGalatBerkas(null);
    setGalatGaleri(null);
    setMemuat(true);

    const isian: IsianArtikel = {
      judul: judul.trim(),
      kategori,
      isi,
      ...(slug.trim() ? { slug: slug.trim() } : {}),
      nama_penulis: penulis.trim() || null,
      status_publikasi: status,
      is_featured: terbit && unggulan,
      is_pinned: terbit && sematan,
    };

    let tersimpan: ArtikelAdminDetail;
    try {
      tersimpan = idKini === null ? await buatArtikel(isian) : await ubahArtikel(idKini, isian);
      setIdKini(tersimpan.id_artikel);
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message);
      } else setUmum('Artikel gagal disimpan. Coba lagi.');
      setMemuat(false);
      return;
    }

    // Thumbnail dan galeri memakai endpoint tersendiri. Bila ada yang gagal, artikel sudah tersimpan: editor tetap terbuka
    // dan simpan berikutnya hanya mengulang yang belum berhasil.
    const gagal: string[] = [];
    try {
      if (berkas) {
        const a = await unggahThumbnail(tersimpan.id_artikel, berkas);
        setThumbnailLama(a.thumbnail_url);
        setBerkas(null);
      } else if (hapusLama && thumbnailLama) {
        await hapusThumbnail(tersimpan.id_artikel);
        setThumbnailLama(null);
        setHapusLama(false);
      }
    } catch (er) {
      setGalatBerkas(er instanceof ApiError ? (er.field('thumbnail') ?? er.message) : 'Thumbnail gagal diunggah.');
      gagal.push('thumbnail');
    }

    // Respons simpan memuat galeri terkini di server, jadi itu pegangan urutan yang benar, juga saat mengulang setelah gagal.
    const g = await terapkanGaleri(tersimpan.id_artikel, galeri, galeriDihapus, tersimpan.galeri);
    setGaleri(g.item);
    setGaleriDihapus(g.dihapus);
    if (g.galat) {
      setGalatGaleri(g.galat);
      gagal.push('galeri');
    }

    router.refresh();
    if (gagal.length) {
      setUmum(`Artikel tersimpan, tetapi ${gagal.join(' dan ')} gagal. Perbaiki lalu simpan lagi.`);
      setMemuat(false);
      return;
    }
    tutup();
  }

  const sisa = MAKS_ISI - isi.length;
  const gambar = pratinjauBerkas ?? (hapusLama ? null : thumbnailLama);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="judul-editor">
      <div className="my-4 flex w-full max-w-3xl flex-col rounded-3xl border border-line bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h3 id="judul-editor" ref={judulModal} tabIndex={-1} className="font-display text-lg font-bold text-ink outline-none">
              {id === null ? 'Tulis Artikel Baru' : 'Ubah Artikel'}
            </h3>
            <p className="text-[11px] text-ink-muted">Publikasikan artikel edukasi dan berita untuk sivitas akademika UNESA</p>
          </div>
          <button type="button" onClick={tutup} aria-label="Tutup" className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition hover:bg-cream hover:text-ink">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {memuatData ? (
          <p role="status" className="p-10 text-center text-xs text-ink-muted">Memuat artikel...</p>
        ) : galatMuat ? (
          <div className="p-6"><KotakGalat>{galatMuat}</KotakGalat></div>
        ) : (
          <form onSubmit={simpan} noValidate className="flex flex-col gap-4 p-6">
            <Medan id="judul-artikel" label="Judul artikel" galat={galat?.field('judul')} petunjuk="Minimal 5 karakter.">
              {(k, i) => <input id={i} type="text" value={judul} maxLength={200} onChange={(e) => setJudul(e.target.value)} placeholder="Mis. Stop Lepas Kalung Kucing UNESA: Ini Alasan Medisnya" className={`${k} font-semibold`} />}
            </Medan>

            <div className="grid gap-4 sm:grid-cols-2">
              <Medan id="kategori-artikel" label="Kategori" galat={galat?.field('kategori')}>
                {(k, i) => (
                  <select id={i} value={kategori} onChange={(e) => setKategori(e.target.value)} className={k}>
                    {KATEGORI_ARTIKEL.map((x) => <option key={x} value={x}>{x}</option>)}
                  </select>
                )}
              </Medan>
              <Medan id="status-artikel" label="Status publikasi" galat={galat?.field('status_publikasi')}>
                {(k, i) => (
                  <select id={i} value={status} onChange={(e) => setStatus(e.target.value as StatusArtikel)} className={k}>
                    {STATUS_ARTIKEL.filter((s) => idKini !== null || s !== 'ARCHIVED').map((s) => <option key={s} value={s}>{NAMA_STATUS_FORM[s]}</option>)}
                  </select>
                )}
              </Medan>
            </div>

            <fieldset disabled={!terbit} className={`rounded-2xl border border-sun/50 bg-sun-light/50 p-3.5 ${terbit ? '' : 'opacity-60'}`}>
              <legend className="px-1 text-[11px] font-bold text-ink">Sorotan di beranda</legend>
              <div className="flex flex-col gap-2 text-xs sm:flex-row sm:gap-6">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input type="checkbox" checked={terbit && unggulan} onChange={(e) => setUnggulan(e.target.checked)} className="mt-0.5 h-4 w-4 accent-magenta" />
                  <span><strong className="text-ink">Artikel utama (headline)</strong><span className="block text-[11px] text-ink-muted">Disorot pada kartu teratas di beranda dan blog</span></span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input type="checkbox" checked={terbit && sematan} onChange={(e) => setSematan(e.target.checked)} className="mt-0.5 h-4 w-4 accent-magenta" />
                  <span><strong className="text-ink">Sematkan</strong><span className="block text-[11px] text-ink-muted">Tetap di atas daftar artikel</span></span>
                </label>
              </div>
              {!terbit && <p className="mt-2 text-[11px] text-ink-muted">Hanya artikel yang berstatus Published yang bisa disorot.</p>}
              {(galat?.field('is_featured') || galat?.field('is_pinned')) && <p className="mt-2 text-[11px] font-semibold text-coral">{galat?.field('is_featured') ?? galat?.field('is_pinned')}</p>}
            </fieldset>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">Isi artikel</span>
                <div role="tablist" aria-label="Mode isi" className="inline-flex gap-1 rounded-xl border border-line bg-cream/60 p-0.5 text-xs font-bold">
                  {(['tulis', 'pratinjau'] as const).map((t) => (
                    <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1 transition ${tab === t ? 'bg-ink text-white' : 'text-ink-light hover:text-ink'}`}>
                      {t === 'tulis' ? 'Tulis' : 'Pratinjau'}
                    </button>
                  ))}
                </div>
              </div>

              {tab === 'tulis' ? (
                <>
                  <div role="toolbar" aria-label="Format teks" className="flex flex-wrap items-center gap-1.5 rounded-t-2xl border border-b-0 border-line bg-cream/70 p-2">
                    {TOMBOL.map((t) => (
                      <button key={t.jenis} type="button" onClick={() => format(t.jenis)} title={t.label} aria-label={t.label} className="flex h-8 min-w-8 items-center justify-center rounded-lg border border-line bg-white px-2 text-xs font-bold text-ink transition hover:border-magenta hover:text-magenta">
                        {t.ikon ? <t.ikon className="h-3.5 w-3.5" aria-hidden /> : t.teks}
                      </button>
                    ))}
                  </div>
                  <textarea
                    ref={area}
                    id="isi-artikel"
                    aria-label="Isi artikel (Markdown)"
                    aria-invalid={!!galat?.field('isi')}
                    value={isi}
                    onChange={(e) => setIsi(e.target.value)}
                    rows={14}
                    className={`block w-full resize-y rounded-b-2xl border bg-white p-4 font-mono text-xs leading-relaxed text-ink focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20 ${galat?.field('isi') ? 'border-coral' : 'border-line'}`}
                  />
                </>
              ) : (
                <div className="max-h-[28rem] min-h-40 overflow-y-auto rounded-2xl border border-line bg-white p-5 sm:p-6">
                  {judul.trim() && <h1 className="mb-5 font-display text-2xl font-extrabold leading-tight text-ink">{judul.trim()}</h1>}
                  {isi.trim() ? <Markdown isi={isi} /> : <p className="text-xs text-ink-muted">Belum ada isi untuk dipratinjau.</p>}
                </div>
              )}
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                {galat?.field('isi') ? (
                  <p className="font-semibold text-coral">{galat.field('isi')}</p>
                ) : (
                  <p className="text-ink-muted">Markdown: # judul, **tebal**, *miring*, - poin, 1. angka, &gt; kutipan, [teks](tautan). Minimal 20 karakter.</p>
                )}
                <span className={`tabular-nums ${sisa < 0 ? 'font-bold text-coral' : 'text-ink-muted'}`}>{isi.length.toLocaleString('id-ID')} / {MAKS_ISI.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Medan id="penulis-artikel" label="Penulis / Kontributor" galat={galat?.field('nama_penulis')} petunjuk="Opsional. Kosongkan untuk menampilkan Tim Jaga Satwa UNESA.">
                {(k, i) => <input id={i} type="text" value={penulis} maxLength={MAKS_NAMA_PENULIS} onChange={(e) => setPenulis(e.target.value)} placeholder="Mis. Divisi Edukasi Jaga Satwa UNESA" className={k} />}
              </Medan>
              <Medan id="slug-artikel" label="Alamat artikel (slug)" galat={galat?.field('slug')} petunjuk="Opsional. Kosongkan agar dibuat dari judul. Huruf kecil, angka, dan tanda hubung.">
                {(k, i) => <input id={i} type="text" value={slug} maxLength={200} onChange={(e) => setSlug(e.target.value)} placeholder="stop-lepas-kalung-kucing" className={`${k} px-3.5 font-mono`} />}
              </Medan>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold text-ink">Thumbnail</p>
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-dashed border-magenta/30 bg-magenta-50/20 p-3.5">
                {gambar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={gambar} alt="Pratinjau thumbnail" className="h-20 w-32 rounded-xl border border-line bg-cream-dark object-cover" />
                ) : (
                  <div className="flex h-20 w-32 items-center justify-center rounded-xl border border-line bg-cream-dark text-[11px] text-ink-muted">Belum ada</div>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={memuat} onClick={() => inputBerkas.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-magenta px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-magenta-dark disabled:opacity-60">
                      <ImagePlus className="h-4 w-4" aria-hidden />
                      {gambar ? 'Ganti gambar' : 'Pilih gambar'}
                    </button>
                    {berkas && <button type="button" onClick={() => setBerkas(null)} className="rounded-xl border border-line px-3 py-2 text-xs font-bold text-ink hover:bg-cream">Batalkan pilihan</button>}
                    {!berkas && thumbnailLama && !hapusLama && (
                      <button type="button" onClick={() => setHapusLama(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-coral/40 px-3 py-2 text-xs font-bold text-coral hover:bg-coral-light">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                        Hapus thumbnail
                      </button>
                    )}
                    {hapusLama && <button type="button" onClick={() => setHapusLama(false)} className="rounded-xl border border-line px-3 py-2 text-xs font-bold text-ink hover:bg-cream">Batal hapus</button>}
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    JPG, PNG, atau WebP, maksimal 5 MB, minimal 200x200 px.
                    {berkas && <> Dipilih: <strong className="text-ink">{berkas.name}</strong> ({ukuranFoto(berkas.size)}).</>}
                    {hapusLama && <> Thumbnail dihapus saat disimpan.</>}
                  </p>
                </div>
                <input ref={inputBerkas} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Berkas thumbnail" onChange={(e) => pilihBerkas(e.target.files?.[0])} />
              </div>
              {(galatBerkas || galat?.field('thumbnail')) && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">{galatBerkas ?? galat?.field('thumbnail')}</p>}
            </div>

            <GaleriEditor item={galeri} ubah={setGaleri} buang={(x) => setGaleriDihapus((d) => [...d, x])} galat={galatGaleri} setGalat={setGalatGaleri} nonaktif={memuat} />

            {umum && <KotakGalat>{umum}</KotakGalat>}
            <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
              <button type="button" onClick={tutup} className="rounded-xl border border-line px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-cream">Batal</button>
              <Tombol type="submit" ikon={Save} memuat={memuat}>Simpan Artikel</Tombol>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
