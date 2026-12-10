'use client';

import { HeartHandshake, MessageCircle, Plus } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import { tanggalPanjang } from '@/lib/format';
import { tautanWhatsApp } from '@/features/adopsi-admin/helpers';
import { KELAS_KONDISI, KELAS_PEMANTAUAN, NAMA_PEMANTAUAN } from '../helpers';
import type { FilterPemantauan, Pemantauan, PilihanAdopsi } from '../types';
import { hrefPemantauan } from '../url';
import { DialogKondisi } from './dialog-kondisi';

interface Props {
  daftar: Pemantauan[];
  pilihan: PilihanAdopsi[];
  filter: FilterPemantauan;
  riwayatId?: number;
  /** Disisipkan di antara banner dan tabel (ringkasan dan filter, dirender server). */
  tengah?: React.ReactNode;
  /** Pengganti tabel saat tidak ada baris. */
  kosong?: React.ReactNode;
  /** Setelah tabel (paginasi dan riwayat). */
  bawah?: React.ReactNode;
}

type Dialog = { tetap: { id_serah_terima: number; judul: string; sejak: string } | null } | null;

const Lencana = ({ kelas, children }: { kelas: string; children: React.ReactNode }) => (
  <span className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold ${kelas}`}>{children}</span>
);

/** Banner, tombol catat baru, dan tabel pemantauan (mengikuti prototipe monitoring.html). */
export function PanelPemantauan({ daftar, pilihan, filter, riwayatId, tengah, kosong, bawah }: Props) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const tutup = useCallback(() => setDialog(null), []);

  return (
    <>
      <section className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-white p-6 shadow-card md:flex-row md:items-center">
        <div>
          <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-magenta/20 bg-magenta-50 px-3 py-1 text-xs font-bold text-magenta">
            <HeartHandshake className="h-3.5 w-3.5" aria-hidden />
            SOP Humas: Follow-Up Rutin Pasca Serah Terima
          </span>
          <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">Pemantauan Kondisi Anabul Teradopsi</h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">
            Adopter memberi kabar tiap 7 hari selama 6 bulan pertama lewat WhatsApp atau CP. Admin yang mencatatnya di sini, supaya tim bisa menindaklanjuti anabul yang sakit, hilang, atau belum ada kabar.
          </p>
        </div>
        <button type="button" onClick={() => setDialog({ tetap: null })} className="inline-flex items-center justify-center gap-2 rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-magenta/40">
          <Plus className="h-4 w-4" aria-hidden />
          Catat Follow-Up Baru
        </button>
      </section>

      {tengah}

      {daftar.length === 0 ? (
        kosong
      ) : (
      <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Pemantauan pasca-adopsi, yang paling mendesak di atas</caption>
            <thead>
              <tr className="border-b border-line bg-cream/60 text-[11px] font-bold uppercase tracking-wider text-ink">
                <th scope="col" className="px-4 py-3.5">Kucing dan adopter</th>
                <th scope="col" className="px-4 py-3.5">Serah terima</th>
                <th scope="col" className="px-4 py-3.5">Kabar terakhir</th>
                <th scope="col" className="px-4 py-3.5">Status pemantauan</th>
                <th scope="col" className="px-4 py-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60 text-xs">
              {daftar.map((p) => {
                const wa = tautanWhatsApp(p.adopter?.nomor_whatsapp);
                const nama = p.kucing?.nama_kucing ?? 'Kucing';
                const berakhir = p.status_pemantauan === 'berakhir';
                return (
                  <tr key={p.id_serah_terima} className={`transition hover:bg-cream/40 ${riwayatId === p.id_serah_terima ? 'bg-magenta-50/60' : ''}`}>
                    <td className="px-4 py-3.5">
                      <strong className="block text-xs font-bold text-ink">{nama} <span className="font-mono text-[11px] font-normal text-ink-muted">{p.kucing?.kode_kucing}</span></strong>
                      <span className="text-[11px] text-ink-muted">Adopter: {p.adopter?.nama ?? 'Tidak tercatat'}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="block font-semibold text-ink">{tanggalPanjang(p.tanggal_serah_terima)}</span>
                      <span className="text-[11px] text-ink-muted">Dipantau sampai {tanggalPanjang(p.masa_pemantauan_sampai)}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      {p.update_terakhir ? (
                        <>
                          <span className="block font-semibold text-ink">{tanggalPanjang(p.update_terakhir.tanggal_update)}</span>
                          <span className="mt-1 flex items-center gap-2">
                            <Lencana kelas={KELAS_KONDISI[p.update_terakhir.status_kondisi]}>{p.update_terakhir.status_kondisi}</Lencana>
                            <span className="text-[11px] text-ink-muted">{p.jumlah_update} pembaruan</span>
                          </span>
                        </>
                      ) : (
                        <span className="text-ink-muted">Belum ada kabar</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Lencana kelas={KELAS_PEMANTAUAN[p.status_pemantauan]}>{NAMA_PEMANTAUAN[p.status_pemantauan]}</Lencana>
                      <span className={`mt-1 block text-[11px] ${p.status_pemantauan === 'terlambat' ? 'font-bold text-coral' : 'text-ink-muted'}`}>
                        {p.status_pemantauan === 'terlambat'
                          ? `Terlambat ${p.terlambat_hari} hari (jatuh tempo ${tanggalPanjang(p.jatuh_tempo)})`
                          : p.status_pemantauan === 'aktif'
                            ? `Kabar berikutnya ${tanggalPanjang(p.jatuh_tempo)}`
                            : p.status_pemantauan === 'berakhir'
                              ? 'Kucing tercatat meninggal'
                              : 'Tidak ada jadwal lagi'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <button
                          type="button"
                          disabled={berakhir}
                          onClick={() => setDialog({ tetap: { id_serah_terima: p.id_serah_terima, judul: `${nama} · Adopter: ${p.adopter?.nama ?? 'Tidak tercatat'}`, sejak: tanggalPanjang(p.tanggal_serah_terima) } })}
                          aria-label={`Catat follow-up ${nama}`}
                          className="rounded-lg bg-magenta px-3 py-1.5 text-xs font-bold text-white transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Catat
                        </button>
                        <Link href={`${hrefPemantauan(filter, { riwayat: p.id_serah_terima })}#riwayat`} scroll aria-label={`Riwayat ${nama}`} className="rounded-lg border border-line px-3 py-1.5 text-xs font-bold text-ink transition hover:bg-cream">Riwayat</Link>
                        {wa ? (
                          <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WA: hubungi adopter ${nama}`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800">
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                            WA
                          </a>
                        ) : (
                          <span className="text-[11px] text-ink-muted">Tanpa WA</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {bawah}

      {dialog && <DialogKondisi tetap={dialog.tetap} pilihan={pilihan} tutup={tutup} />}
    </>
  );
}
