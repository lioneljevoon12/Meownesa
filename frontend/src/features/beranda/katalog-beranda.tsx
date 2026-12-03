'use client';

import { Building2, Calendar, Cat, HelpCircle, Palette, Search, ShieldCheck, Sparkles, Stethoscope, Tag, Trees, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { daftarKucing } from '@/features/kucing/api';
import { CatCard } from '@/features/kucing/components/cat-card';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { labelLokasi, labelSteril, labelUsia, simbolGender, siapAdopsi } from '@/features/kucing/helpers';
import type { Kucing } from '@/features/kucing/types';

interface Props {
  awal: Kucing[];
  total: number;
  totalSiap: number;
  kampus: { id_kampus: number; nama_kampus: string }[];
}

type Filter = 'ALL' | 'AVAILABLE' | number;

const PER_KARTU = 6;

export function KatalogBeranda({ awal, total, totalSiap, kampus }: Props) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const [q, setQ] = useState('');
  const [daftar, setDaftar] = useState(awal);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);
  const [pratinjau, setPratinjau] = useState<Kucing | null>(null);
  const permintaan = useRef(0);
  const pertama = useRef(true);

  useEffect(() => {
    if (pertama.current) {
      pertama.current = false;
      return;
    }
    const id = ++permintaan.current;
    const t = setTimeout(async () => {
      setMemuat(true);
      setGagal(false);
      try {
        const hasil = await daftarKucing(
          {
            q: q.trim(),
            status: filter === 'AVAILABLE' ? 'Tersedia' : undefined,
            id_kampus: typeof filter === 'number' ? String(filter) : undefined,
          },
          PER_KARTU,
        );
        if (id === permintaan.current) setDaftar(hasil.kucing);
      } catch {
        if (id === permintaan.current) setGagal(true);
      } finally {
        if (id === permintaan.current) setMemuat(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [filter, q]);

  const query = new URLSearchParams();
  if (q.trim()) query.set('q', q.trim());
  if (filter === 'AVAILABLE') query.set('status', 'Tersedia');
  if (typeof filter === 'number') query.set('id_kampus', String(filter));
  const hrefSemua = query.size ? `/kucing?${query}` : '/kucing';

  const pill = (aktif: boolean) =>
    `flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
      aktif ? 'bg-magenta text-white shadow-sm' : 'border border-line bg-white text-ink hover:bg-magenta-50'
    }`;

  return (
    <section id="kucing" className="mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20">
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-magenta">
            <Cat className="h-3.5 w-3.5" aria-hidden />
            <span>Katalog Kucing Kampus UNESA</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">Kucing Terdata &amp; Siap Diadopsi</h2>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            Semua kucing di bawah ini merupakan kucing binaan resmi Jaga Satwa UNESA yang telah diperiksa kesehatannya dan diberi kalung pengenal.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-magenta">
            <Search className="h-4 w-4" aria-hidden />
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama kucing atau lokasi..."
            aria-label="Cari kucing"
            className="w-full rounded-full border border-line bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
          />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-line pb-4" role="group" aria-label="Saring kucing">
        <button type="button" onClick={() => setFilter('ALL')} aria-pressed={filter === 'ALL'} className={pill(filter === 'ALL')}>
          Semua Kucing ({total})
        </button>
        <button type="button" onClick={() => setFilter('AVAILABLE')} aria-pressed={filter === 'AVAILABLE'} className={pill(filter === 'AVAILABLE')}>
          <Sparkles className="h-3.5 w-3.5 text-sun-dark" aria-hidden />
          Siap Diadopsi ({totalSiap})
        </button>
        {kampus.map((k, i) => (
          <button key={k.id_kampus} type="button" onClick={() => setFilter(k.id_kampus)} aria-pressed={filter === k.id_kampus} className={pill(filter === k.id_kampus)}>
            {i % 2 === 0 ? <Building2 className="h-3.5 w-3.5 text-magenta" aria-hidden /> : <Trees className="h-3.5 w-3.5 text-emerald-600" aria-hidden />}
            {k.nama_kampus}
          </button>
        ))}
      </div>

      <div aria-busy={memuat} className={memuat ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
        {gagal ? (
          <div className="py-16 text-center">
            <h3 className="font-display text-lg font-bold text-ink">Daftar belum bisa dimuat</h3>
            <p className="mt-1 text-xs text-ink-muted">Server tidak merespons. Coba ubah filter atau muat ulang halaman.</p>
          </div>
        ) : daftar.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-magenta/10 text-magenta">
              <HelpCircle className="h-8 w-8" aria-hidden />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Kucing Tidak Ditemukan</h3>
            <p className="mt-1 text-xs text-ink-muted">Coba cari dengan kata kunci nama kucing atau kampus yang lain.</p>
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {daftar.map((k) => (
              <li key={k.id_kucing} className="flex">
                <div className="flex w-full flex-col [&>article]:flex-1">
                  <CatCard kucing={k} onPratinjau={setPratinjau} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-8 text-center">
        <Link href={hrefSemua} className="text-xs font-bold text-magenta hover:underline">
          Lihat semua kucing →
        </Link>
      </div>

      {pratinjau && <Pratinjau kucing={pratinjau} onTutup={() => setPratinjau(null)} />}
    </section>
  );
}

function Pratinjau({ kucing: k, onTutup }: { kucing: Kucing; onTutup: () => void }) {
  const siap = siapAdopsi(k);
  const steril = labelSteril(k);
  const gender = simbolGender(k);
  const tombolTutup = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    tombolTutup.current?.focus();
    const tekan = (e: KeyboardEvent) => e.key === 'Escape' && onTutup();
    document.addEventListener('keydown', tekan);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', tekan);
      document.body.style.overflow = overflow;
    };
  }, [onTutup]);

  const info = [
    { label: 'Kode Kalung', ikon: Tag, nilai: k.kode_kucing, warna: 'text-magenta', nilaiWarna: 'text-ink' },
    { label: 'Usia', ikon: Calendar, nilai: labelUsia(k), warna: 'text-magenta', nilaiWarna: 'text-ink' },
    { label: 'Sterilisasi', ikon: Stethoscope, nilai: steril, warna: 'text-emerald-600', nilaiWarna: k.status_steril === 'Sudah' ? 'text-emerald-700' : 'text-ink' },
    { label: 'Warna Bulu', ikon: Palette, nilai: k.warna_bulu, warna: 'text-magenta', nilaiWarna: 'text-ink' },
  ].filter((i) => i.nilai);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      onClick={onTutup}
      role="dialog"
      aria-modal="true"
      aria-label={`Profil ${k.nama_kucing}`}
    >
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl border border-line bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="relative h-64 bg-cream">
          <CatPhoto src={k.foto_utama} alt={k.nama_kucing} className="h-full w-full" />
          <button
            ref={tombolTutup}
            type="button"
            onClick={onTutup}
            aria-label="Tutup"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-ink shadow transition hover:bg-white"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          <span
            className={`absolute bottom-3 left-3 flex items-center gap-1 rounded-full px-3 py-1 text-xs shadow-md ${
              siap ? 'bg-sun font-extrabold text-ink' : 'bg-magenta font-bold text-white'
            }`}
          >
            {siap ? <Sparkles className="h-3.5 w-3.5" aria-hidden /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
            {siap ? 'Siap Diadopsi' : 'Terdata di UNESA'}
          </span>
        </div>

        <div className="flex flex-col gap-4 p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-extrabold text-ink">{k.nama_kucing}</h3>
              {gender && <span className="rounded-lg bg-cream px-2.5 py-1 text-sm font-bold text-magenta">{gender}</span>}
            </div>
            {labelLokasi(k) && <p className="mt-0.5 text-xs text-ink-muted">{labelLokasi(k)}</p>}
          </div>

          {info.length > 0 && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              {info.map((i) => (
                <div key={i.label} className="rounded-xl border border-line bg-cream p-2.5">
                  <span className="mb-0.5 flex items-center gap-1 text-[11px] text-ink-muted">
                    <i.ikon className={`h-3 w-3 ${i.warna}`} aria-hidden /> {i.label}
                  </span>
                  <span className={`font-bold ${i.nilaiWarna}`}>{i.nilai}</span>
                </div>
              ))}
            </div>
          )}

          {k.deskripsi && (
            <div>
              <span className="mb-1 block text-xs font-bold text-ink">Karakteristik &amp; Kebiasaan:</span>
              <p className="rounded-xl border border-magenta/10 bg-magenta-50/50 p-3 text-xs leading-relaxed text-ink-light">{k.deskripsi}</p>
            </div>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button type="button" onClick={onTutup} className="flex-1 rounded-xl border border-line py-2.5 text-xs font-bold text-ink transition hover:bg-cream">
              Tutup
            </button>
            <Link href={`/kucing/${k.id_kucing}`} className="flex-1 rounded-xl border border-line py-2.5 text-center text-xs font-bold text-ink transition hover:bg-cream">
              Detail &amp; Galeri
            </Link>
            {siap && (
              <Link href={`/adopsi?kucing=${k.id_kucing}`} className="flex-1 rounded-xl bg-magenta py-2.5 text-center text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark">
                Ajukan Adopsi
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
