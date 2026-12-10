import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ServerCrash } from 'lucide-react';
import { StatePanel } from '@/components/state-panel';
import { berandaPeran } from '@/lib/peran';
import { bacaSesi, profilSaya } from '@/lib/sesi';
import { AdminShell } from '@/features/admin/components/admin-shell';
import { SinkronProvider } from '@/features/lapangan/sinkron-provider';
import { SesiProvider } from '@/features/sesi/sesi-provider';

export const metadata: Metadata = {
  title: { default: 'Panel Admin', template: '%s | Panel Admin MeowNesa' },
  robots: { index: false, follow: false },
};

/**
 * Pemeriksaan sungguhan untuk seluruh /admin (proxy.ts hanya memeriksa keberadaan cookie): token ditanyakan ke
 * backend setiap render. Sesi yang sudah mati diarahkan ke /sesi/berakhir untuk membuang cookie basinya.
 * Pembatasan per peran per halaman dilakukan di masing-masing page lewat `wajibPeran`.
 */
export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const profil = await profilSaya();

  if (profil === undefined) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-1 items-center p-6">
        <StatePanel icon={ServerCrash} judul="Server tidak merespons">Panel belum bisa dimuat. Muat ulang halaman ini sebentar lagi.</StatePanel>
      </div>
    );
  }
  if (!profil) redirect('/sesi/berakhir');
  // Adopter yang mengetik /admin: kembalikan ke areanya sendiri, bukan tampilkan panel yang tidak boleh ia pakai.
  if (profil.role === 'adopter') redirect(berandaPeran(profil.role));

  const sesi = await bacaSesi();

  return (
    <SesiProvider profil={profil} kedaluwarsaAwal={sesi?.kedaluwarsa ?? null}>
      <SinkronProvider>
        <AdminShell>{children}</AdminShell>
      </SinkronProvider>
    </SesiProvider>
  );
}
