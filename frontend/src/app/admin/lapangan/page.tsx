import type { Metadata } from 'next';
import { wajibPeran } from '@/lib/sesi';
import { PapanLapangan } from '@/features/lapangan/components/papan-lapangan';

export const metadata: Metadata = { title: 'Mode Lapangan' };

/**
 * Halaman ini sengaja hampir tanpa data server: seluruh isinya dibaca dari penyimpanan di perangkat. Itu yang
 * membuat cangkangnya bisa disimpan service worker dan dibuka tanpa sinyal.
 */
export default async function HalamanLapangan() {
  await wajibPeran(['admin']);
  return <PapanLapangan />;
}
