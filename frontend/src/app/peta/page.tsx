import { MapPinOff, WifiOff } from 'lucide-react';
import type { Metadata } from 'next';
import { StatePanel } from '@/components/state-panel';
import { PetaView } from '@/features/peta/components/peta-view';
import { persebaran } from '@/features/peta/api';
import { angka } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Peta lokasi',
  description: 'Titik lokasi kucing di kampus UNESA beserta jumlahnya.',
};

export const revalidate = 60;

export default async function HalamanPeta() {
  const data = await persebaran().catch(() => null);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Peta lokasi</h1>
        <p className="mt-2 text-ink-light">
          {data ? (
            <>
              <span className="tabular-nums">{angka(data.titik.length)}</span> titik di {data.kampus.length} kampus. Angka di peta adalah jumlah kucing.
            </>
          ) : (
            'Titik lokasi kucing di kampus'
          )}
        </p>
      </header>

      <div className="mt-8">
        {!data ? (
          <StatePanel icon={WifiOff} judul="Peta belum bisa dimuat">
            Server tidak merespons. Muat ulang halaman ini sebentar lagi.
          </StatePanel>
        ) : data.titik.length === 0 ? (
          <StatePanel icon={MapPinOff} judul="Belum ada titik lokasi">
            Koordinat lokasi belum diisi oleh pengelola.
          </StatePanel>
        ) : (
          <>
            <PetaView titik={data.titik} />
            {data.meta.tanpa_koordinat > 0 && (
              <p className="mt-4 text-xs text-ink-muted">
                <span className="tabular-nums">{data.meta.tanpa_koordinat}</span> lokasi belum punya koordinat dan tidak tampil di peta
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
