import { Check, Eye, Heart, MapPin, Shield, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { labelSteril, labelUsia, siapAdopsi } from '../helpers';
import type { Kucing } from '../types';
import { CatPhoto } from './cat-photo';

/** Kartu pada halaman Informasi Kucing (mengikuti src/cat-informations/index.html). */
export function KartuKatalog({ kucing: k }: { kucing: Kucing }) {
  const siap = siapAdopsi(k);
  const steril = labelSteril(k);
  const usia = labelUsia(k);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/kucing/${k.id_kucing}`} className="relative block h-60 overflow-hidden bg-cream" tabIndex={-1} aria-hidden>
        <CatPhoto src={k.foto_utama} alt="" className="h-full w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 z-10">
          <span className={`flex items-center gap-1 rounded-full px-3 py-1 font-display text-xs font-extrabold shadow-sm ${siap ? 'bg-sun text-ink' : 'bg-magenta text-white'}`}>
            {siap ? <Check className="h-3 w-3" aria-hidden /> : <Shield className="h-3 w-3" aria-hidden />}
            {siap ? 'Siap Adopsi' : 'Terdata Kampus'}
          </span>
        </div>
        {k.lokasi && (
          <div className="absolute right-3 top-3 z-10">
            <span className="rounded-full border border-line bg-white/90 px-2.5 py-1 text-[10px] font-bold text-ink backdrop-blur-md">{k.lokasi.nama_kampus}</span>
          </div>
        )}
        <div className="absolute bottom-3 right-3 z-10">
          <span className="rounded bg-ink/70 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">{k.kode_kucing}</span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-display text-2xl font-extrabold text-ink transition group-hover:text-magenta">
                <Link href={`/kucing/${k.id_kucing}`}>{k.nama_kucing}</Link>
              </h3>
              <span className="text-xs font-medium text-ink-muted">{[k.jenis_kelamin, usia].filter(Boolean).join(' • ')}</span>
            </div>
            <span className="rounded-full border border-magenta/15 bg-magenta-50 px-2.5 py-1 text-xs font-bold text-magenta">{k.kode_kucing}</span>
          </div>

          {k.lokasi && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-magenta" aria-hidden />
              <span>{k.lokasi.nama_lokasi}</span>
            </p>
          )}

          {(steril || k.warna_bulu) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {steril && (
                <span
                  className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                    k.status_steril === 'Sudah' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-sun/40 bg-sun/25 text-ink'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden />
                  {steril}
                </span>
              )}
              {k.warna_bulu && <span className="rounded-md border border-line/60 bg-cream px-2 py-0.5 text-[10px] font-medium text-ink-light">{k.warna_bulu}</span>}
            </div>
          )}

          {k.deskripsi && <p className="mt-3 line-clamp-2 rounded-xl bg-cream/40 p-2 text-xs leading-relaxed text-ink-light">{k.deskripsi}</p>}
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
          <Link href={`/kucing/${k.id_kucing}`} className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-line py-2.5 text-center text-xs font-bold text-ink transition hover:bg-cream">
            <Eye className="h-3.5 w-3.5 text-magenta" aria-hidden />
            <span>Lihat Detail</span>
          </Link>
          {siap ? (
            <Link href={`/adopsi?kucing=${k.id_kucing}`} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-magenta py-2.5 text-center text-xs font-bold text-white shadow transition hover:bg-magenta-dark">
              <Heart className="h-3.5 w-3.5" aria-hidden />
              <span>Adopsi</span>
            </Link>
          ) : (
            <span className="flex-1 rounded-xl bg-cream py-2.5 text-center text-xs font-semibold text-ink-muted">Binaan Kampus</span>
          )}
        </div>
      </div>
    </article>
  );
}
