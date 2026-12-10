import Link from 'next/link';

/** Dua halaman M09 berbagi tab ini: pemantauan resmi dan kotak masuk laporan dari adopter. */
export function TabPemantauan({ aktif, menunggu }: { aktif: 'pemantauan' | 'laporan'; menunggu: number }) {
  const kelas = (on: boolean) =>
    `inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${on ? 'bg-ink text-white shadow-sm' : 'text-ink-light hover:bg-white hover:text-ink'}`;
  return (
    <nav aria-label="Bagian pemantauan" className="inline-flex gap-1 self-start rounded-2xl border border-line bg-cream/60 p-1">
      <Link href="/admin/pasca-adopsi" aria-current={aktif === 'pemantauan' ? 'page' : undefined} className={kelas(aktif === 'pemantauan')}>Pemantauan</Link>
      <Link href="/admin/laporan-adopter" aria-current={aktif === 'laporan' ? 'page' : undefined} className={kelas(aktif === 'laporan')}>
        Laporan Adopter
        {menunggu > 0 && <span className="rounded-full bg-coral px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-white" aria-label={`${menunggu} menunggu ditinjau`}>{menunggu}</span>}
      </Link>
    </nav>
  );
}
