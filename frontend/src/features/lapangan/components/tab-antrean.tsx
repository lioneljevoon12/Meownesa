'use client';

import { CloudUpload, Trash2 } from 'lucide-react';
import { Tombol } from '@/components/form-ui';
import { buangAntrean } from '../antrean';
import { useSinkron } from '../sinkron-provider';
import type { ItemAntrean, SalinanLokal } from '../types';

const tgl = (s: string) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${s}T00:00:00Z`));
const jam = (ms: number) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(ms));

interface Props {
  salinan: SalinanLokal;
  idUser: number;
}

/** Semua catatan yang belum sampai ke server, dengan alasan penolakan bagi yang ditolak. Tidak ada yang hilang diam-diam. */
export function TabAntrean({ salinan, idUser }: Props) {
  const { online, sedang, sinkronkan } = useSinkron();
  const milikSaya = salinan.antrean.filter((i) => i.id_user === idUser).sort((a, b) => a.dibuat_pada - b.dibuat_pada);
  const milikLain = salinan.antrean.length - milikSaya.length;
  const namaKucing = (id: number | null) => (id ? salinan.kucing.find((k) => k.id_kucing === id)?.nama_kucing : null);
  const namaLokasi = (id: number) => salinan.lokasi.find((l) => l.id_lokasi === id)?.nama_lokasi ?? `Lokasi #${id}`;

  const uraian = (i: ItemAntrean) =>
    i.jenis === 'feeding'
      ? `Feeding ${i.payload.status_pemberian} · ${namaKucing(i.payload.id_kucing) ?? namaLokasi(i.payload.id_lokasi)} · ${tgl(i.payload.tanggal)}`
      : `${i.payload.jenis_tindakan} · ${namaKucing(i.payload.id_kucing) ?? `Kucing #${i.payload.id_kucing}`} · ${tgl(i.payload.tanggal)}`;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
        <p className="text-xs text-ink-light">
          {milikSaya.length === 0
            ? 'Semua catatan sudah tersimpan di server.'
            : milikSaya.some((i) => i.status === 'menunggu')
              ? 'Catatan di bawah ini tersimpan aman di perangkat ini dan dikirim otomatis saat ada sinyal.'
              : 'Catatan di bawah ini ditolak server dan tidak akan dikirim ulang. Buang bila memang sudah tercatat atau tidak berlaku.'}
        </p>
        <Tombol type="button" ikon={CloudUpload} memuat={sedang} disabled={!online || milikSaya.every((i) => i.status !== 'menunggu')} onClick={() => void sinkronkan()}>
          Kirim sekarang
        </Tombol>
      </div>

      {milikLain > 0 && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
          Ada {milikLain} catatan milik akun lain di perangkat ini. Catatan itu dikirim setelah pemiliknya masuk di sini; tidak dikirim atas nama akun Anda.
        </p>
      )}

      {milikSaya.length > 0 && (
        <ul className="divide-y divide-line/60 rounded-2xl border border-line bg-white shadow-card">
          {milikSaya.map((i) => (
            <li key={i.client_uuid} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="min-w-0">
                <strong className="block text-sm font-semibold text-ink">{uraian(i)}</strong>
                <span className="text-[11px] text-ink-muted">Dicatat {jam(i.dibuat_pada)} WIB</span>
                {i.status === 'ditolak' && <span role="alert" className="mt-1 block text-[11px] font-semibold text-coral">Ditolak server: {i.galat}</span>}
              </span>
              <div className="flex items-center gap-2">
                <span className={`rounded-md px-2 py-1 text-[11px] font-bold ${i.status === 'ditolak' ? 'bg-coral/10 text-coral' : 'bg-amber-100 text-amber-800'}`}>{i.status === 'ditolak' ? 'Ditolak' : 'Menunggu kirim'}</span>
                <Tombol type="button" varian="bahaya" ikon={Trash2} className="!px-3 !py-1.5 !text-[11px]" onClick={() => void buangAntrean(i.client_uuid)} aria-label={`Buang catatan: ${uraian(i)}`}>
                  Buang
                </Tombol>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
