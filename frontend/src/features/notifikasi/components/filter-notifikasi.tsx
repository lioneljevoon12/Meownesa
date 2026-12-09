import Link from 'next/link';
import { KANAL, type FilterNotifikasi, type MetaNotifikasi, type StatusNotifikasi } from '../types';

const LABEL_STATUS: Record<StatusNotifikasi, string> = { PENDING: 'Menunggu', TERKIRIM: 'Terkirim', GAGAL: 'Gagal' };

export function hrefNotifikasi(f: FilterNotifikasi, ubah: Partial<FilterNotifikasi> & { page?: number | undefined }) {
  const gabung = { ...f, page: undefined, ...ubah };
  const q = new URLSearchParams();
  if (gabung.kanal) q.set('kanal', gabung.kanal);
  if (gabung.status) q.set('status', gabung.status);
  if (gabung.jenis) q.set('jenis', gabung.jenis);
  if (gabung.page && gabung.page > 1) q.set('page', String(gabung.page));
  const s = q.toString();
  return s ? `/admin/notifikasi?${s}` : '/admin/notifikasi';
}

const pil = (aktif: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${aktif ? 'border-magenta bg-magenta text-white shadow-sm' : 'border-line bg-white text-ink-light hover:border-magenta/40 hover:text-magenta'}`;

/** Tab status (dengan jumlahnya) dan pil kanal. Semuanya tautan biasa: filter hidup di URL. */
export function FilterNotifikasiBar({ filter, meta }: { filter: FilterNotifikasi; meta: MetaNotifikasi }) {
  const jumlah = meta.jumlah_per_status;
  const semua = Object.values(jumlah).reduce((n, v) => n + v, 0);

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Status pengiriman" className="flex flex-wrap gap-2">
        <Link href={hrefNotifikasi(filter, { status: undefined })} aria-current={!filter.status ? 'page' : undefined} className={pil(!filter.status)}>
          Semua ({semua})
        </Link>
        {(Object.keys(LABEL_STATUS) as StatusNotifikasi[]).map((s) => (
          <Link key={s} href={hrefNotifikasi(filter, { status: s })} aria-current={filter.status === s ? 'page' : undefined} className={pil(filter.status === s)}>
            {LABEL_STATUS[s]} ({jumlah[s]})
          </Link>
        ))}
      </nav>
      <nav aria-label="Kanal" className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-ink-muted">Kanal:</span>
        <Link href={hrefNotifikasi(filter, { kanal: undefined })} aria-current={!filter.kanal ? 'page' : undefined} className={pil(!filter.kanal)}>Semua</Link>
        {KANAL.map((k) => (
          <Link key={k} href={hrefNotifikasi(filter, { kanal: k })} aria-current={filter.kanal === k ? 'page' : undefined} className={pil(filter.kanal === k)}>
            {k}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function Paginasi({ filter, meta }: { filter: FilterNotifikasi; meta: MetaNotifikasi }) {
  if (meta.halaman_akhir <= 1) return null;
  const kelas = 'rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-cream';
  return (
    <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
      {meta.halaman > 1 ? <Link href={hrefNotifikasi(filter, { page: meta.halaman - 1 })} className={kelas}>← Sebelumnya</Link> : <span />}
      <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} notifikasi</span>
      {meta.halaman < meta.halaman_akhir ? <Link href={hrefNotifikasi(filter, { page: meta.halaman + 1 })} className={kelas}>Berikutnya →</Link> : <span />}
    </nav>
  );
}
