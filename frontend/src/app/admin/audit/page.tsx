import type { Metadata } from 'next';
import { History, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { waktuWib } from '@/features/pengurus/helpers';
import { daftarAudit, filterDariUrl, opsiAudit } from '@/features/audit/api';
import { FilterAuditBar } from '@/features/audit/components/filter-audit';
import { adaFilterAudit, hrefAudit } from '@/features/audit/url';

export const metadata: Metadata = { title: 'Audit Log Aktivitas' };

export default async function HalamanAudit({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await wajibPeran(['superadmin']);
  let filter = filterDariUrl(await searchParams);

  let data;
  try {
    const opsi = await opsiAudit();
    // Modul dan aktivitas yang tidak pernah tercatat dibuang, supaya kotak pilihan dan hasil tidak saling bertentangan.
    filter = {
      ...filter,
      nama_tabel: filter.nama_tabel && opsi.nama_tabel.includes(filter.nama_tabel) ? filter.nama_tabel : undefined,
      aktivitas: filter.aktivitas && opsi.aktivitas.includes(filter.aktivitas) ? filter.aktivitas : undefined,
    };
    data = { hasil: await daftarAudit(filter), opsi };
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Audit log belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const { daftar, meta } = data.hasil;
  const namaPengguna = filter.id_user ? daftar.find((b) => b.pengguna?.id_user === filter.id_user)?.pengguna?.nama : undefined;
  const kelas = 'rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink shadow-sm transition hover:bg-cream';

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <div className="rounded-3xl border border-line bg-white p-6 shadow-card">
        <h1 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Audit Log Aktivitas</h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-ink-muted">
          Rekam jejak setiap perubahan data, login, dan aksi penting pengurus. Log hanya bisa dibaca: tidak ada cara mengubah atau menghapusnya dari aplikasi. Waktu ditampilkan dalam WIB.
        </p>
      </div>

      <FilterAuditBar filter={filter} opsi={data.opsi} namaPengguna={namaPengguna} />

      {daftar.length === 0 ? (
        <StatePanel
          icon={History}
          judul={adaFilterAudit(filter) ? 'Tidak ada aktivitas yang sesuai' : 'Belum ada aktivitas tercatat'}
          aksi={adaFilterAudit(filter) ? <Link href={hrefAudit({ sort: filter.sort })} className="text-xs font-bold text-magenta hover:underline">Hapus filter</Link> : undefined}
        >
          {adaFilterAudit(filter) ? 'Coba longgarkan modul, aktivitas, atau rentang tanggal.' : 'Aktivitas akan muncul di sini begitu ada perubahan data.'}
        </StatePanel>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Audit log aktivitas</caption>
              <thead>
                <tr className="border-b border-line bg-cream/60 text-[11px] font-bold text-ink">
                  <th scope="col" className="px-4 py-3.5">Waktu</th>
                  <th scope="col" className="px-4 py-3.5">Pengguna</th>
                  <th scope="col" className="px-4 py-3.5">Modul</th>
                  <th scope="col" className="px-4 py-3.5">Aktivitas</th>
                  <th scope="col" className="px-4 py-3.5">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60 text-xs">
                {daftar.map((b) => (
                  <tr key={b.id_audit} className="transition hover:bg-cream/40">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] font-semibold text-ink">{waktuWib(b.waktu_aktivitas)}</td>
                    <td className="px-4 py-3">
                      {b.pengguna ? (
                        <Link href={hrefAudit(filter, { id_user: b.pengguna.id_user, page: undefined })} title="Saring aktivitas pengguna ini" className="group block">
                          <span className="block font-semibold text-ink group-hover:text-magenta">{b.pengguna.nama}</span>
                          <span className="block text-[11px] text-ink-muted">{b.pengguna.role_label}</span>
                        </Link>
                      ) : (
                        <span className="text-ink-muted">Tidak dikenal</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{b.nama_tabel ? <span className="rounded border border-line bg-cream px-2 py-0.5 text-[10px] font-bold text-ink">{b.nama_tabel}</span> : <span className="text-ink-muted">-</span>}</td>
                    <td className="px-4 py-3 font-bold text-ink">{b.aktivitas}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-ink-muted">{b.id_data ? `#${b.id_data}` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta.halaman_akhir > 1 && (
        <nav aria-label="Halaman" className="flex items-center justify-between gap-3 text-xs">
          {meta.halaman > 1 ? <Link href={hrefAudit(filter, { page: meta.halaman - 1 })} className={kelas}>← Sebelumnya</Link> : <span />}
          <span className="font-semibold text-ink-muted">Halaman {meta.halaman} dari {meta.halaman_akhir} · {meta.total} catatan</span>
          {meta.halaman < meta.halaman_akhir ? <Link href={hrefAudit(filter, { page: meta.halaman + 1 })} className={kelas}>Berikutnya →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
