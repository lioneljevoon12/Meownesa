import { ShieldCheck, Sparkles, Tag } from 'lucide-react';
import Link from 'next/link';
import { labelLokasi, labelSteril, labelUsia, simbolGender, siapAdopsi } from '../helpers';
import type { Kucing } from '../types';
import { CatPhoto } from './cat-photo';

interface Props {
  kucing: Kucing;
  /** Bila diisi, foto dan nama membuka pratinjau cepat (beranda); bila tidak, menuju halaman detail. */
  onPratinjau?: (k: Kucing) => void;
}

/** Kartu kucing mengikuti prototipe (index.html, bagian Katalog Kucing). */
export function CatCard({ kucing: k, onPratinjau }: Props) {
  const siap = siapAdopsi(k);
  const steril = labelSteril(k);
  const meta = [labelUsia(k), labelLokasi(k)].filter(Boolean).join(' • ');
  const gender = simbolGender(k);

  const Buka = ({ children, className }: { children: React.ReactNode; className: string }) =>
    onPratinjau ? (
      <button type="button" onClick={() => onPratinjau(k)} className={`${className} text-left`}>
        {children}
      </button>
    ) : (
      <Link href={`/kucing/${k.id_kucing}`} className={className}>
        {children}
      </Link>
    );

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-all duration-300 hover:shadow-lg">
      <Buka className="relative block h-56 w-full overflow-hidden bg-cream">
        <CatPhoto src={k.foto_utama} alt={k.nama_kucing} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <span
          className={`absolute left-3 top-3 flex items-center gap-1 rounded-full px-3 py-1 text-xs shadow-md ${
            siap ? 'bg-sun font-extrabold text-ink' : 'bg-magenta-100 font-bold text-magenta'
          }`}
        >
          {siap ? <Sparkles className="h-3 w-3" aria-hidden /> : <ShieldCheck className="h-3 w-3" aria-hidden />}
          {siap ? 'Siap Adopsi' : 'Terdata Kampus'}
        </span>
        <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-ink/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
          <Tag className="h-3 w-3 text-sun" aria-hidden />
          {k.kode_kucing}
        </span>
      </Buka>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl font-extrabold text-ink transition group-hover:text-magenta">
              <Buka className="block">{k.nama_kucing}</Buka>
            </h3>
            {gender && <span className="rounded-md bg-magenta-50 px-2 py-0.5 text-xs font-bold text-magenta">{gender}</span>}
          </div>
          {meta && <p className="mt-1 text-xs font-medium text-ink-muted">{meta}</p>}

          {steril && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              <span
                className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                  k.status_steril === 'Sudah' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-sun/30 bg-sun/20 text-ink'
                }`}
              >
                <ShieldCheck className="h-3 w-3" aria-hidden />
                {steril}
              </span>
            </div>
          )}

          {k.deskripsi && <p className="mt-3 line-clamp-2 rounded-xl border border-line/50 bg-cream/50 p-2.5 text-xs leading-relaxed text-ink-light">{k.deskripsi}</p>}
        </div>

        <div className="flex items-center gap-2 border-t border-line pt-2">
          <Link href={`/kucing/${k.id_kucing}`} className="flex-1 rounded-xl border border-line py-2 text-center text-xs font-bold text-ink transition hover:bg-cream">
            Detail &amp; Galeri
          </Link>
          {siap ? (
            <Link href={`/adopsi?kucing=${k.id_kucing}`} className="flex-1 rounded-xl bg-magenta py-2 text-center text-xs font-bold text-white shadow transition hover:bg-magenta-dark">
              Ajukan Adopsi
            </Link>
          ) : (
            <span className="flex-1 rounded-xl bg-cream py-2 text-center text-xs font-semibold text-ink-muted">Binaan Kampus</span>
          )}
        </div>
      </div>
    </article>
  );
}
