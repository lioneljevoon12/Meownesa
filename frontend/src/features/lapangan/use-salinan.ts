'use client';

import { useEffect, useState } from 'react';
import { langgananPerubahan } from './db';
import { muatSalinan } from './sinkron';
import type { SalinanLokal } from './types';

/** Salinan lokal yang selalu mutakhir: dimuat ulang tiap kali penyimpanan berubah (tulis lokal, sinkron, tab lain). */
export function useSalinan(): { salinan: SalinanLokal | null; galat: string | null } {
  const [salinan, setSalinan] = useState<SalinanLokal | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    const muat = () =>
      muatSalinan().then(
        (s) => !batal && (setSalinan(s), setGalat(null)),
        (e: unknown) => !batal && setGalat(e instanceof Error ? e.message : 'Penyimpanan lokal tidak dapat dibuka.'),
      );
    void muat();
    const unsub = langgananPerubahan(() => void muat());
    return () => {
      batal = true;
      unsub();
    };
  }, []);

  return { salinan, galat };
}
