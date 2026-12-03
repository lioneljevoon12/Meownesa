'use client';

import 'leaflet/dist/leaflet.css';
import { Building2, Heart, MousePointerClick, Trees } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker } from 'leaflet';
import { daftarKucing } from '@/features/kucing/api';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { labelUsia, simbolGender, siapAdopsi } from '@/features/kucing/helpers';
import type { Kucing } from '@/features/kucing/types';
import { angka } from '@/lib/format';
import type { KampusPeta, TitikPeta } from '../types';

interface Props {
  titik: TitikPeta[];
  kampus: KampusPeta[];
  tanpaKoordinat: number;
}

const PUSAT_SURABAYA: [number, number] = [-7.3, 112.7];

// Ikon kucing (garis, set lucide) untuk penanda; ditulis langsung karena penanda Leaflet berupa string HTML.
const IKON_KUCING =
  '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17l-.75-.75Z"/></svg>';

const KELAS_PENANDA = 'flex h-11 w-11 flex-col items-center justify-center rounded-full border-2 border-white bg-magenta text-white shadow-card transition';

export function PetaKampus({ titik, kampus, tanpaKoordinat }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<LeafletMap | null>(null);
  const leaflet = useRef<typeof import('leaflet') | null>(null);
  const penanda = useRef<Map<number, Marker>>(new Map());
  const [siap, setSiap] = useState(false);

  // Kampus dengan kucing terbanyak tampil lebih dulu, seperti pilihan awal di prototipe.
  const daftarKampus = [...kampus].sort((a, b) => b.jumlah_kucing - a.jumlah_kucing);
  const [kampusAktif, setKampusAktif] = useState(daftarKampus[0]?.id_kampus ?? 0);
  const titikKampus = titik.filter((t) => t.id_kampus === kampusAktif);
  const [spotAktif, setSpotAktif] = useState<number | null>(titikKampus[0]?.id_lokasi ?? null);

  const statistik = {
    spot: titikKampus.length,
    kucing: titikKampus.reduce((n, t) => n + t.jumlah_kucing, 0),
    siap: titikKampus.reduce((n, t) => n + t.jumlah_siap_adopsi, 0),
  };

  // Peta dibuat sekali; penanda mengikuti kampus aktif.
  useEffect(() => {
    let batal = false;
    const marker = penanda.current;

    (async () => {
      const L = (await import('leaflet')).default;
      if (batal || !wadah.current || peta.current) return;
      leaflet.current = L;

      const map = L.map(wadah.current, { scrollWheelZoom: false }).setView(PUSAT_SURABAYA, 12);
      peta.current = map;
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      for (const t of titik) {
        const ikon = L.divIcon({
          className: '',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
          html: `<div data-pin="${t.id_lokasi}" class="${KELAS_PENANDA}${t.jumlah_kucing > 0 ? '' : ' !bg-ink-muted'}">${IKON_KUCING}<span class="text-[11px] font-bold leading-none tabular-nums">${t.jumlah_kucing}</span></div>`,
        });
        const m = L.marker([t.lat, t.lng], { icon: ikon, title: t.nama_lokasi, keyboard: true })
          .addTo(map)
          .bindTooltip(`${t.nama_lokasi} · ${t.jumlah_kucing} kucing`, { direction: 'top', offset: [0, -18] })
          .on('click', () => {
            setKampusAktif(t.id_kampus);
            setSpotAktif(t.id_lokasi);
          });
        marker.set(t.id_lokasi, m);
      }
      setSiap(true);
    })();

    return () => {
      batal = true;
      peta.current?.remove();
      peta.current = null;
      marker.clear();
      setSiap(false);
    };
  }, [titik]);

  // Tampilkan hanya penanda kampus aktif, lalu arahkan peta ke sana.
  useEffect(() => {
    const L = leaflet.current;
    const map = peta.current;
    if (!siap || !L || !map) return;
    penanda.current.forEach((m, id) => {
      const milik = titik.find((t) => t.id_lokasi === id)?.id_kampus === kampusAktif;
      if (milik) m.addTo(map);
      else m.remove();
    });
    if (titikKampus.length === 1) map.setView([titikKampus[0].lat, titikKampus[0].lng], 17);
    else if (titikKampus.length > 1) map.fitBounds(L.latLngBounds(titikKampus.map((t) => [t.lat, t.lng] as [number, number])), { padding: [48, 48], maxZoom: 18 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siap, kampusAktif]);

  // Tandai penanda aktif.
  useEffect(() => {
    document.querySelectorAll<HTMLElement>('[data-pin]').forEach((el) => {
      const aktif = el.dataset.pin === String(spotAktif);
      el.classList.toggle('scale-110', aktif);
      el.classList.toggle('ring-4', aktif);
      el.classList.toggle('ring-sun', aktif);
    });
  }, [spotAktif, kampusAktif, siap]);

  function pilihKampus(id: number) {
    setKampusAktif(id);
    setSpotAktif(titik.find((t) => t.id_kampus === id)?.id_lokasi ?? null);
  }

  function pilihSpot(t: TitikPeta) {
    setSpotAktif(t.id_lokasi);
    peta.current?.flyTo([t.lat, t.lng], Math.max(peta.current.getZoom(), 17), { duration: 0.6 });
  }

  const spot = titik.find((t) => t.id_lokasi === spotAktif) ?? null;
  const kampusDipilih = kampus.find((k) => k.id_kampus === kampusAktif);

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center rounded-2xl border border-magenta/20 bg-magenta-50 p-1" role="group" aria-label="Pilih kampus">
            {daftarKampus.map((k, i) => (
              <button
                key={k.id_kampus}
                type="button"
                aria-pressed={kampusAktif === k.id_kampus}
                onClick={() => pilihKampus(k.id_kampus)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 font-display text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
                  kampusAktif === k.id_kampus ? 'bg-magenta text-white shadow-sm' : 'text-ink/75 hover:text-magenta'
                }`}
              >
                {i % 2 === 0 ? <Building2 className="h-4 w-4" aria-hidden /> : <Trees className="h-4 w-4" aria-hidden />}
                <span>{k.nama_kampus}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 pt-2 text-xs text-ink/70">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-2.5 w-2.5 rounded-full bg-magenta" aria-hidden />
            <strong>{kampusDipilih?.nama_kampus}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-magenta/10 px-2.5 py-1 font-bold tabular-nums text-magenta">📍 {angka(statistik.spot)} Spot Gedung</span>
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-bold tabular-nums text-emerald-800">🐾 {angka(statistik.kucing)} Kucing Terdata</span>
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-bold tabular-nums text-amber-800">💖 {angka(statistik.siap)} Siap Adopsi</span>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="relative flex flex-col overflow-hidden rounded-3xl border border-line bg-white p-3 shadow-card lg:col-span-8">
          <div ref={wadah} className="z-10 h-[420px] overflow-hidden rounded-2xl bg-cream-dark sm:h-[560px]" role="region" aria-label="Peta persebaran kucing" />
          <div className="pointer-events-none absolute left-6 top-6 z-20 hidden items-center gap-2 rounded-2xl border border-line bg-white/90 px-3.5 py-2 text-xs font-medium text-ink shadow-md backdrop-blur-md sm:flex">
            <MousePointerClick className="h-4 w-4 text-magenta" aria-hidden />
            <span>Klik salah satu pin untuk melihat daftar kucing di lokasi tersebut</span>
          </div>
          {tanpaKoordinat > 0 && <p className="mt-2 px-1 text-[11px] text-ink-muted">{tanpaKoordinat} lokasi belum punya koordinat dan tidak tampil di peta</p>}
        </div>

        <aside className="flex max-h-[620px] flex-col gap-4 overflow-y-auto rounded-3xl border border-line bg-white p-5 shadow-card lg:sticky lg:top-24 lg:col-span-4" aria-label="Detail lokasi">
          <DaftarLokasi titik={titikKampus} aktif={spotAktif} onPilih={pilihSpot} />
          {spot && <PanelSpot key={spot.id_lokasi} spot={spot} />}
        </aside>
      </div>
    </div>
  );
}

function DaftarLokasi({ titik, aktif, onPilih }: { titik: TitikPeta[]; aktif: number | null; onPilih: (t: TitikPeta) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Lokasi">
      {titik.map((t) => (
        <button
          key={t.id_lokasi}
          type="button"
          aria-pressed={aktif === t.id_lokasi}
          onClick={() => onPilih(t)}
          className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta ${
            aktif === t.id_lokasi ? 'border-magenta bg-magenta text-white' : 'border-line bg-cream text-ink hover:bg-magenta-50'
          }`}
        >
          {t.nama_lokasi} <span className="tabular-nums opacity-70">({t.jumlah_kucing})</span>
        </button>
      ))}
    </div>
  );
}

function PanelSpot({ spot }: { spot: TitikPeta }) {
  const [kucing, setKucing] = useState<Kucing[] | null>(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let batal = false;
    daftarKucing({ id_lokasi: String(spot.id_lokasi) }, 50)
      .then((h) => !batal && setKucing(h.kucing))
      .catch(() => !batal && setGagal(true));
    return () => {
      batal = true;
    };
  }, [spot.id_lokasi]);

  return (
    <>
      <div className="border-b border-line pb-3">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border border-magenta/20 bg-magenta-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-magenta">{spot.nama_kampus}</span>
          <span className="text-xs font-bold tabular-nums text-ink-muted">{spot.jumlah_kucing} Kucing di Spot Ini</span>
        </div>
        <h3 className="mt-2 font-display text-xl font-extrabold leading-tight text-ink">{spot.nama_lokasi}</h3>
      </div>

      <div className="flex flex-col gap-3" aria-busy={!kucing && !gagal}>
        {gagal && <p className="text-xs text-ink-muted">Daftar kucing belum bisa dimuat. Coba pilih lokasi lain lalu kembali.</p>}
        {!kucing && !gagal && <div className="h-24 rounded-2xl bg-cream" />}
        {kucing?.length === 0 && <p className="text-xs text-ink-muted">Belum ada kucing terdata di lokasi ini.</p>}
        {kucing?.map((c) => (
          <div key={c.id_kucing} className="flex flex-col gap-2 rounded-2xl border border-line bg-cream/50 p-3 transition hover:bg-cream">
            <div className="flex items-center gap-3">
              <CatPhoto src={c.foto_utama} alt={c.nama_kucing} className="h-14 w-14 flex-shrink-0 rounded-xl border border-line object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h4 className="truncate font-display text-base font-bold text-ink">{c.nama_kucing}</h4>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${siapAdopsi(c) ? 'bg-sun text-ink' : 'border border-magenta/20 bg-magenta-50 text-magenta'}`}>
                    {siapAdopsi(c) ? 'Siap Adopsi' : 'Terdata Kampus'}
                  </span>
                </div>
                <span className="block text-xs text-ink-muted">{[simbolGender(c), labelUsia(c)].filter(Boolean).join(' • ')}</span>
                <span className="block truncate text-[11px] font-semibold text-magenta">{c.kode_kucing}</span>
              </div>
            </div>
            {c.deskripsi && <p className="line-clamp-3 rounded-xl border border-line/60 bg-white/80 p-2 text-[11px] leading-relaxed text-ink-light">{c.deskripsi}</p>}
            <div className="flex items-center gap-2 pt-1">
              <Link href={`/kucing/${c.id_kucing}`} className="flex-1 rounded-lg border border-line bg-white py-1.5 text-center text-[11px] font-bold text-ink transition hover:bg-cream">
                Lihat Profil
              </Link>
              {siapAdopsi(c) && (
                <Link href={`/adopsi?kucing=${c.id_kucing}`} className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-magenta py-1.5 text-center text-[11px] font-bold text-white shadow-sm transition hover:bg-magenta-dark">
                  <Heart className="h-3 w-3" aria-hidden /> Adopsi
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
