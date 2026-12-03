'use client';

import { useState } from 'react';
import type { FotoKucing } from '../types';
import { CatPhoto } from './cat-photo';

interface Props {
  nama: string;
  foto: FotoKucing[];
  /** Dipakai bila galeri kosong tetapi foto utama ada. */
  cadangan: string | null;
}

export function Galeri({ nama, foto, cadangan }: Props) {
  const daftar = foto.length ? foto : cadangan ? [{ id_foto_kucing: 0, url: cadangan, is_utama: true }] : [];
  const awal = Math.max(0, daftar.findIndex((f) => f.is_utama));
  const [aktif, setAktif] = useState(awal);
  const saatIni = daftar[aktif];

  return (
    <div>
      <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line">
        <CatPhoto src={saatIni?.url} alt={nama} prioritas className="h-full w-full" />
      </div>

      {daftar.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6" aria-label="Foto lainnya">
          {daftar.map((f, i) => (
            <li key={f.id_foto_kucing}>
              <button
                type="button"
                onClick={() => setAktif(i)}
                aria-label={`Foto ${i + 1} dari ${daftar.length}`}
                aria-current={i === aktif}
                className={`block aspect-square w-full overflow-hidden rounded-lg border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-magenta focus-visible:ring-offset-2 ${
                  i === aktif ? 'border-magenta' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <CatPhoto src={f.url} alt="" className="h-full w-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
