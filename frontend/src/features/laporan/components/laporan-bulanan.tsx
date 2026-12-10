import { angka, tanggalPanjang } from '@/lib/format';
import { NAMA_STATUS } from '@/features/adopsi-admin/helpers';
import { namaBulan, persen } from '../helpers';
import type { LaporanBulanan } from '../types';

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section className="break-inside-avoid">
      <h3 className="mb-3 border-b border-line pb-2 font-display text-base font-bold text-ink">{judul}</h3>
      {children}
    </section>
  );
}

function Angka({ label, nilai, catatan }: { label: string; nilai: React.ReactNode; catatan?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-cream/50 p-4 print:bg-white">
      <dt className="text-[11px] font-semibold text-ink-muted">{label}</dt>
      <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-ink">{nilai}</dd>
      {catatan && <dd className="mt-0.5 text-[10px] leading-snug text-ink-muted">{catatan}</dd>}
    </div>
  );
}

const sel = 'px-3 py-2 text-xs';

/** Isi laporan yang dicetak untuk pihak kampus: semua angka berasal dari backend (dihitung langsung dari data sumber). */
export function LaporanBulananIsi({ l, berjalan, dicetak }: { l: LaporanBulanan; berjalan: boolean; dicetak: string }) {
  const f = l.feeding;
  const jenis = Object.entries(l.kesehatan);
  const totalTindakan = jenis.reduce((n, [, v]) => n + v, 0);

  return (
    <div className="flex flex-col gap-7">
      <header className="border-b-2 border-magenta pb-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-magenta">Jaga Satwa UNESA</p>
        <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Laporan Bulanan {namaBulan(l.bulan)}</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Periode {tanggalPanjang(l.dari)} sampai {tanggalPanjang(l.sampai)}. Dicetak {dicetak}.
        </p>
        {berjalan && <p className="mt-2 inline-block rounded-lg bg-sun-light px-2.5 py-1 text-[11px] font-semibold text-ink print:border print:border-sun">Bulan ini belum selesai, angka masih bisa bertambah.</p>}
      </header>

      <Bagian judul="Populasi kucing">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Angka label="Di kampus saat ini" nilai={angka(l.kucing.di_kampus_saat_ini)} />
          <Angka label="Baru terdata" nilai={angka(l.kucing.baru_terdata)} />
          <Angka label="Ditandai almarhum" nilai={angka(l.kucing.ditandai_almarhum)} />
          <Angka label="Ditandai hilang" nilai={angka(l.kucing.ditandai_hilang)} />
          <Angka label="Ditemukan kembali" nilai={angka(l.kucing.ditemukan_kembali)} />
        </dl>
      </Bagian>

      <Bagian judul="Sterilisasi">
        <dl className="grid grid-cols-2 gap-3 sm:max-w-xl">
          <Angka label="Tindakan sterilisasi bulan ini" nilai={angka(l.sterilisasi.tindakan_bulan_ini)} />
          <Angka label="Kucing di kampus yang sudah steril" nilai={persen(l.sterilisasi.persentase_saat_ini)} catatan="Kondisi saat laporan dibuka." />
        </dl>
      </Bagian>

      <Bagian judul="Feeding">
        <dl className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Angka label="Sesi tuntas" nilai={angka(f.tuntas)} />
          <Angka label="Sesi belum diberi" nilai={angka(f.belum)} />
          <Angka label="Persentase tuntas" nilai={persen(f.persen_tuntas)} catatan={f.persen_tuntas === null ? 'Belum ada catatan bulan ini.' : undefined} />
          <Angka label="Hari tercatat" nilai={angka(f.hari_tercatat)} />
        </dl>
        {f.per_lokasi.length === 0 ? (
          <p className="text-xs text-ink-muted">Belum ada catatan feeding di lokasi mana pun pada bulan ini.</p>
        ) : (
          <div role="region" tabIndex={0} aria-label="Feeding per lokasi (dapat digulir)" className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[30rem] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-cream/70 text-[11px] font-bold text-ink-muted print:bg-white">
                  <th scope="col" className={sel}>Lokasi</th>
                  <th scope="col" className={sel}>Kampus</th>
                  <th scope="col" className={`${sel} text-right`}>Tuntas</th>
                  <th scope="col" className={`${sel} text-right`}>Belum</th>
                  <th scope="col" className={`${sel} text-right`}>% tuntas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {f.per_lokasi.map((x) => (
                  <tr key={x.id_lokasi}>
                    <td className={`${sel} font-semibold text-ink`}>{x.nama_lokasi ?? '-'}</td>
                    <td className={`${sel} text-ink-light`}>{x.nama_kampus ?? '-'}</td>
                    <td className={`${sel} text-right tabular-nums`}>{angka(x.tuntas)}</td>
                    <td className={`${sel} text-right tabular-nums`}>{angka(x.belum)}</td>
                    <td className={`${sel} text-right font-bold tabular-nums text-ink`}>{persen(x.persen_tuntas)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Bagian>

      <div className="grid gap-7 md:grid-cols-2">
        <Bagian judul="Kesehatan">
          <p className="mb-2 text-xs text-ink-muted">{angka(totalTindakan)} tindakan tercatat.</p>
          <ul className="divide-y divide-line rounded-2xl border border-line text-xs">
            {jenis.map(([nama, n]) => (
              <li key={nama} className="flex items-center justify-between px-3 py-2">
                <span className="text-ink-light">{nama}</span>
                <span className="font-bold tabular-nums text-ink">{angka(n)}</span>
              </li>
            ))}
          </ul>
        </Bagian>

        <Bagian judul="Adopsi">
          <dl className="mb-3 grid grid-cols-2 gap-3">
            <Angka label="Pengajuan masuk" nilai={angka(l.adopsi.pengajuan_masuk)} />
            <Angka label="Adopsi selesai" nilai={angka(l.adopsi.adopsi_selesai)} />
          </dl>
          <p className="mb-2 text-xs text-ink-muted">
            Rata-rata proses pengajuan sampai serah terima: <strong className="text-ink">{l.adopsi.rata_rata_hari_proses === null ? '-' : `${new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(l.adopsi.rata_rata_hari_proses)} hari`}</strong>
          </p>
          <ul className="divide-y divide-line rounded-2xl border border-line text-xs">
            {Object.entries(l.adopsi.pengajuan_per_status).map(([s, n]) => (
              <li key={s} className="flex items-center justify-between px-3 py-2">
                <span className="text-ink-light">Pengajuan {(NAMA_STATUS[s] ?? s).toLowerCase()}</span>
                <span className="font-bold tabular-nums text-ink">{angka(n)}</span>
              </li>
            ))}
          </ul>
        </Bagian>
      </div>

      <Bagian judul="Pemantauan pasca-adopsi">
        <dl className="grid grid-cols-2 gap-3 sm:max-w-xl">
          <Angka label="Laporan adopter masuk" nilai={angka(l.pemantauan.laporan_adopter_masuk)} />
          <Angka label="Pembaruan kondisi dicatat" nilai={angka(l.pemantauan.pembaruan_dicatat)} />
        </dl>
      </Bagian>
    </div>
  );
}
