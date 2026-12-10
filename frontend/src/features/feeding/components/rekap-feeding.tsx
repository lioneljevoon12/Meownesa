import { angka } from '@/lib/format';
import { hariSingkat } from '../tanggal';
import type { Hitungan, Rekap } from '../types';

const persen = (p: number | null) => (p === null ? '–' : `${String(p).replace('.', ',')}%`);

function BatangPersen({ nilai }: { nilai: number | null }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-cream-dark" aria-hidden>
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${nilai ?? 0}%` }} />
      </div>
      <span className="font-mono text-[11px] font-bold text-ink">{persen(nilai)}</span>
    </div>
  );
}

function Angka({ h }: { h: Hitungan }) {
  return (
    <>
      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-700">{angka(h.tuntas)}</td>
      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-coral">{angka(h.belum)}</td>
      <td className="px-4 py-2.5 text-right font-mono tabular-nums text-ink-light">{angka(h.terjadwal)}</td>
    </>
  );
}

const TH = 'px-4 py-3 text-right';

export function RekapFeeding({ r }: { r: Rekap }) {
  const r0 = r.ringkasan;
  const maks = Math.max(1, ...r.per_hari.map((h) => h.tuntas + h.belum + h.terjadwal));
  const kartu = [
    { label: 'Catatan masuk', nilai: angka(r0.total) },
    { label: 'Tuntas', nilai: angka(r0.tuntas) },
    { label: 'Belum', nilai: angka(r0.belum) },
    { label: 'Terjadwal', nilai: angka(r0.terjadwal) },
    { label: 'Persen tuntas', nilai: persen(r0.persen_tuntas) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {kartu.map((k) => (
          <div key={k.label} className="rounded-2xl border border-line bg-white p-4 shadow-card">
            <dt className="text-[11px] font-semibold text-ink-muted">{k.label}</dt>
            <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">{k.nilai}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-3 text-[11px] text-ink-muted">Persen tuntas dihitung dari catatan Tuntas dan Belum; yang Terjadwal belum dihitung.</p>

      <section className="rounded-2xl border border-line bg-white p-5 shadow-card" aria-label="Per hari">
        <h3 className="mb-4 font-display text-sm font-extrabold text-ink">Per hari</h3>
        <div className="flex h-36 items-end gap-1 overflow-x-auto" role="img" aria-label="Grafik jumlah catatan per hari">
          {r.per_hari.map((h) => {
            const total = h.tuntas + h.belum + h.terjadwal;
            return (
              <div key={h.tanggal} className="flex min-w-[1.25rem] flex-1 flex-col items-center gap-1" title={`${h.tanggal}: ${h.tuntas} tuntas, ${h.belum} belum, ${h.terjadwal} terjadwal`}>
                <div className="flex h-28 w-full flex-col justify-end overflow-hidden rounded-t-md bg-cream/60">
                  {total > 0 && (
                    <>
                      <div className="bg-sun" style={{ height: `${(h.terjadwal / maks) * 100}%` }} />
                      <div className="bg-coral" style={{ height: `${(h.belum / maks) * 100}%` }} />
                      <div className="bg-emerald-600" style={{ height: `${(h.tuntas / maks) * 100}%` }} />
                    </>
                  )}
                </div>
                <span className="font-mono text-[9px] text-ink-muted">{r.per_hari.length > 8 ? h.tanggal.slice(8) : hariSingkat(h.tanggal)}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 flex flex-wrap gap-4 text-[11px] text-ink-muted">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" /> Tuntas</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-coral" /> Belum</span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sun" /> Terjadwal</span>
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card" aria-label="Per lokasi">
          <h3 className="border-b border-line px-5 py-3.5 font-display text-sm font-extrabold text-ink">Per lokasi</h3>
          {r.per_lokasi.length === 0 ? <p className="p-5 text-xs text-ink-muted">Belum ada catatan pada periode ini.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-xs">
                <thead><tr className="bg-cream/60 text-[11px] font-bold text-ink"><th scope="col" className="px-4 py-3 text-left">Lokasi</th><th scope="col" className={TH}>Tuntas</th><th scope="col" className={TH}>Belum</th><th scope="col" className={TH}>Jadwal</th><th scope="col" className="px-4 py-3 text-left">Tuntas</th></tr></thead>
                <tbody className="divide-y divide-line/60">
                  {r.per_lokasi.map((l) => (
                    <tr key={l.id_lokasi}>
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink">{l.nama_lokasi ?? '–'}<span className="block text-[11px] font-normal text-ink-muted">{l.nama_kampus}</span></th>
                      <Angka h={l} />
                      <td className="px-4 py-2.5"><BatangPersen nilai={l.persen_tuntas} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-card" aria-label="Per petugas">
          <h3 className="border-b border-line px-5 py-3.5 font-display text-sm font-extrabold text-ink">Per petugas</h3>
          {r.per_petugas.length === 0 ? <p className="p-5 text-xs text-ink-muted">Belum ada catatan pada periode ini.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[28rem] text-xs">
                <thead><tr className="bg-cream/60 text-[11px] font-bold text-ink"><th scope="col" className="px-4 py-3 text-left">Petugas</th><th scope="col" className={TH}>Tuntas</th><th scope="col" className={TH}>Belum</th><th scope="col" className={TH}>Jadwal</th><th scope="col" className="px-4 py-3 text-left">Tuntas</th></tr></thead>
                <tbody className="divide-y divide-line/60">
                  {r.per_petugas.map((p) => (
                    <tr key={p.id_user ?? 0}>
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink">{p.nama ?? '–'}</th>
                      <Angka h={p} />
                      <td className="px-4 py-2.5"><BatangPersen nilai={p.persen_tuntas} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
