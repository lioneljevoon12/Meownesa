'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import { tanggalPanjang } from '@/lib/format';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { KELAS_KONDISI } from '@/features/pasca-adopsi/helpers';
import { alasanTidakBisaLapor, infoPemantauan } from '../helpers';
import type { DetailAdopsi } from '../types';
import { DialogLaporan } from './dialog-laporan';
import { DaftarLaporanSaya, DaftarRiwayatResmi } from './riwayat-laporan';

/** Satu kucing adopsi: status pemantauan, tombol kirim kabar, kabar yang pernah dikirim, dan riwayat resmi. */
export function KartuAdopsi({ adopsi }: { adopsi: DetailAdopsi }) {
  const [dialog, setDialog] = useState(false);
  const { kucing, pemantauan } = adopsi;
  const info = infoPemantauan(adopsi);
  const terkunci = alasanTidakBisaLapor(adopsi);
  const idJudul = `kucing-${adopsi.id_serah_terima}`;

  return (
    <article aria-labelledby={idJudul} className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:p-6">
        <CatPhoto src={kucing.foto_utama} alt={`Foto ${kucing.nama_kucing}`} className="h-40 w-full flex-shrink-0 rounded-2xl border border-line sm:h-32 sm:w-32" />

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div>
            <h2 id={idJudul} className="font-display text-xl font-extrabold text-ink">
              {kucing.nama_kucing} <span className="font-mono text-xs font-normal text-ink-muted">{kucing.kode_kucing}</span>
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Diserahterimakan {tanggalPanjang(adopsi.tanggal_serah_terima)} · pengajuan <span className="font-mono">{adopsi.nomor_pengajuan}</span>
            </p>
          </div>

          <div className={`rounded-2xl border px-4 py-3 ${info.kelas}`}>
            <p className="text-xs font-extrabold">{info.judul}</p>
            <p className="mt-0.5 text-xs leading-relaxed">{info.keterangan}</p>
          </div>

          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            <div>
              <dt className="text-[11px] font-semibold text-ink-muted">Kondisi terakhir tercatat</dt>
              <dd className="mt-0.5">
                {pemantauan.kondisi_terkini ? <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_KONDISI[pemantauan.kondisi_terkini]}`}>{pemantauan.kondisi_terkini}</span> : <span className="text-ink-muted">Belum ada</span>}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-ink-muted">Catatan resmi</dt>
              <dd className="mt-0.5 font-bold text-ink">{pemantauan.jumlah_update}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-ink-muted">Kabar menunggu ditinjau</dt>
              <dd className="mt-0.5 font-bold text-ink">{adopsi.laporan_menunggu}</dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDialog(true)}
              disabled={!!terkunci}
              aria-describedby={terkunci ? `${idJudul}-kunci` : undefined}
              className="inline-flex items-center gap-2 rounded-xl bg-magenta px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-magenta-dark disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              <Send className="h-4 w-4" aria-hidden />
              Kirim Kabar Kondisi
            </button>
          </div>
          {terkunci && <p id={`${idJudul}-kunci`} className="text-[11px] font-semibold text-ink-muted">{terkunci}</p>}
        </div>
      </div>

      <div className="grid gap-6 border-t border-line bg-cream/30 p-5 sm:p-6 lg:grid-cols-2">
        <section aria-labelledby={`${idJudul}-laporan`}>
          <h3 id={`${idJudul}-laporan`} className="font-display text-sm font-extrabold text-ink">Kabar yang Anda kirim</h3>
          <p className="mb-3 mt-0.5 text-[11px] text-ink-muted">Menampilkan 20 kabar terbaru.</p>
          <DaftarLaporanSaya daftar={adopsi.laporan_saya} idSerahTerima={adopsi.id_serah_terima} />
        </section>
        <section aria-labelledby={`${idJudul}-riwayat`}>
          <h3 id={`${idJudul}-riwayat`} className="font-display text-sm font-extrabold text-ink">Riwayat pemantauan resmi</h3>
          <p className="mb-3 mt-0.5 text-[11px] text-ink-muted">Dicatat oleh pengurus Jaga Satwa.</p>
          <DaftarRiwayatResmi daftar={adopsi.riwayat_kondisi} />
        </section>
      </div>

      {dialog && <DialogLaporan adopsi={adopsi} tutup={() => setDialog(false)} />}
    </article>
  );
}
