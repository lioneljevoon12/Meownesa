'use client';

import 'leaflet/dist/leaflet.css';
import { ArrowUpRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, Marker } from 'leaflet';
import type { TitikPeta } from '../types';

interface Props {
  titik: TitikPeta[];
}

const PUSAT_SURABAYA: [number, number] = [-7.3, 112.7];

function ukuran(jumlah: number) {
  return Math.min(44, 24 + Math.sqrt(jumlah) * 4);
}

const SEMUA = 0;

export function PetaView({ titik }: Props) {
  const wadah = useRef<HTMLDivElement>(null);
  const peta = useRef<LeafletMap | null>(null);
  const leaflet = useRef<typeof import('leaflet') | null>(null);
  const penanda = useRef<Map<number, Marker>>(new Map());
  const [aktif, setAktif] = useState<number | null>(null);
  const [siap, setSiap] = useState(false);

  const daftarKampus = Object.values(
    titik.reduce<Record<number, { id: number; nama: string; kucing: number }>>((acc, t) => {
      const k = (acc[t.id_kampus] ??= { id: t.id_kampus, nama: t.nama_kampus, kucing: 0 });
      k.kucing += t.jumlah_kucing;
      return acc;
    }, {}),
  );
  // Awal: kampus dengan kucing terbanyak, karena titik antarkampus terlalu berjauhan untuk satu tampilan.
  const [kampusAktif, setKampusAktif] = useState(() => [...daftarKampus].sort((a, b) => b.kucing - a.kucing)[0]?.id ?? SEMUA);
  const titikTampil = kampusAktif === SEMUA ? titik : titik.filter((t) => t.id_kampus === kampusAktif);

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
        const d = ukuran(t.jumlah_kucing);
        const ikon = L.divIcon({
          className: '',
          iconSize: [d, d],
          iconAnchor: [d / 2, d / 2],
          html: `<div style="width:${d}px;height:${d}px" class="flex items-center justify-center rounded-full border-2 border-white ${
            t.jumlah_kucing > 0 ? 'bg-magenta' : 'bg-ink-muted'
          } font-body text-xs font-semibold tabular-nums text-white shadow-card">${t.jumlah_kucing}</div>`,
        });

        const isi = document.createElement('div');
        isi.className = 'font-body';
        const nama = document.createElement('strong');
        nama.textContent = t.nama_lokasi;
        const ket = document.createElement('div');
        ket.className = 'mt-0.5 text-xs';
        ket.textContent = `${t.nama_kampus} · ${t.jumlah_kucing} kucing`;
        const tautan = document.createElement('a');
        tautan.href = `/kucing?id_lokasi=${t.id_lokasi}`;
        tautan.className = 'mt-1.5 inline-block text-xs font-semibold text-magenta';
        tautan.textContent = 'Lihat kucing';
        isi.append(nama, ket, tautan);

        // Penanda kecil di atas penanda besar agar tidak tertutup saat berhimpitan.
        const m = L.marker([t.lat, t.lng], { icon: ikon, title: t.nama_lokasi, keyboard: true, zIndexOffset: Math.max(0, 1000 - t.jumlah_kucing * 10) })
          .addTo(map)
          .bindPopup(isi)
          .on('click', () => setAktif(t.id_lokasi));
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

  // Arahkan tampilan ke kampus yang dipilih.
  useEffect(() => {
    const L = leaflet.current;
    const map = peta.current;
    if (!siap || !L || !map || titikTampil.length === 0) return;
    if (titikTampil.length === 1) map.setView([titikTampil[0].lat, titikTampil[0].lng], 17);
    else map.fitBounds(L.latLngBounds(titikTampil.map((t) => [t.lat, t.lng] as [number, number])), { padding: [48, 48], maxZoom: 18 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siap, kampusAktif]);

  function fokus(t: TitikPeta) {
    setAktif(t.id_lokasi);
    const m = penanda.current.get(t.id_lokasi);
    peta.current?.flyTo([t.lat, t.lng], Math.max(peta.current.getZoom(), 16), { duration: 0.6 });
    m?.openPopup();
  }

  const perKampus = Object.entries(
    titikTampil.reduce<Record<string, TitikPeta[]>>((acc, t) => {
      (acc[t.nama_kampus] ??= []).push(t);
      return acc;
    }, {}),
  );

  const chip = 'inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2';

  return (
    <div>
      {daftarKampus.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Pilih kampus">
          {[...daftarKampus.map((k) => ({ id: k.id, nama: k.nama })), { id: SEMUA, nama: 'Semua kampus' }].map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kampusAktif === k.id}
              onClick={() => setKampusAktif(k.id)}
              className={`${chip} ${kampusAktif === k.id ? 'border-magenta bg-magenta text-white' : 'border-line-dark text-ink-light hover:bg-magenta-50'}`}
            >
              {k.nama}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <div ref={wadah} className="h-[420px] overflow-hidden rounded-2xl border border-line bg-cream-dark sm:h-[560px]" role="region" aria-label="Peta persebaran kucing" />
      </div>

      <div className="lg:col-span-4">
        <div className="max-h-[560px] space-y-6 overflow-y-auto pr-1">
          {perKampus.map(([kampus, daftar]) => (
            <section key={kampus}>
              <h2 className="mb-2 text-xs font-medium text-ink-muted">{kampus}</h2>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                {daftar.map((t) => (
                  <li key={t.id_lokasi} className={`flex items-center gap-2 pr-2 ${aktif === t.id_lokasi ? 'bg-magenta-50' : ''}`}>
                    <button
                      type="button"
                      onClick={() => fokus(t)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-4 py-3 text-left transition hover:bg-magenta-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-magenta"
                    >
                      <MapPin size={16} strokeWidth={1.5} className="shrink-0 text-ink-muted" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">{t.nama_lokasi}</span>
                        <span className="block text-xs tabular-nums text-ink-muted">
                          {t.jumlah_kucing} kucing
                          {t.jumlah_siap_adopsi > 0 && ` · ${t.jumlah_siap_adopsi} siap diadopsi`}
                        </span>
                      </span>
                    </button>
                    <Link
                      href={`/kucing?id_lokasi=${t.id_lokasi}`}
                      aria-label={`Lihat kucing di ${t.nama_lokasi}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition hover:bg-magenta-50 hover:text-magenta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta"
                    >
                      <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
