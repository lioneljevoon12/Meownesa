'use client';

import { Check, RotateCcw, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, KotakSukses, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { ubahStatus } from '../aksi';
import type { Screening, StatusPengajuan } from '../types';

interface Props {
  idPengajuan: number;
  status: StatusPengajuan;
  screening: Screening | null;
}

type Tujuan = 'SCREENING' | 'DISETUJUI' | 'DITOLAK';

const PESAN_KONFIRMASI: Record<Tujuan, string> = {
  SCREENING: 'Kucing akan ditahan untuk pengajuan ini dan tidak dapat diajukan orang lain. Pemohon diberi tahu bahwa pengajuannya sedang diperiksa.',
  DISETUJUI: 'Pemohon diberi tahu bahwa pengajuannya disetujui. Kucing tetap ditahan sampai serah terima dicatat.',
  DITOLAK: 'Penolakan tidak dapat dibatalkan. Pemohon diberi tahu, dan kucing yang ditahan kembali tersedia untuk pengajuan lain.',
};

/** Hanya transisi yang sah menurut backend (PengajuanAdopsi::TRANSISI) yang ditampilkan; status akhir tidak punya tombol. */
export function AksiStatus({ idPengajuan, status, screening }: Props) {
  const router = useRouter();
  const [konfirmasi, setKonfirmasi] = useState<Tujuan | null>(null);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  if (status === 'DITOLAK' || status === 'SELESAI' || status === 'DIBATALKAN') {
    return <p className="text-xs text-ink-muted">Status ini sudah final dan tidak dapat diubah.</p>;
  }

  const bisaSetujui = !!screening && screening.hasil_screening !== 'Tidak Lolos';
  const alasanTidak = !screening ? 'Isi hasil pemeriksaan lebih dulu untuk menyetujui.' : screening.hasil_screening === 'Tidak Lolos' ? 'Hasil pemeriksaan Tidak Lolos. Ubah hasilnya bila ingin menyetujui.' : null;

  async function jalankan(ke: Tujuan) {
    setMemuat(true);
    setGalat(null);
    setPesan(null);
    try {
      const res = await ubahStatus(idPengajuan, ke);
      setPesan(res.message ?? 'Status diperbarui.');
      setKonfirmasi(null);
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? (e.field('status') ?? e.message) : 'Status gagal diubah. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  const tombol = (ke: Tujuan, label: string, ikon: typeof Check, varian: 'utama' | 'garis' | 'bahaya', nonaktif = false) => (
    <Tombol key={ke} type="button" ikon={ikon} varian={varian} disabled={nonaktif || memuat} onClick={() => { setGalat(null); setPesan(null); setKonfirmasi(ke); }}>
      {label}
    </Tombol>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {status === 'MENUNGGU' && tombol('SCREENING', 'Mulai Pemeriksaan', Search, 'utama')}
        {status === 'SCREENING' && tombol('DISETUJUI', 'Setujui Pengajuan', Check, 'utama', !bisaSetujui)}
        {status === 'DISETUJUI' && tombol('SCREENING', 'Kembalikan ke Pemeriksaan', RotateCcw, 'garis')}
        {tombol('DITOLAK', status === 'DISETUJUI' ? 'Batalkan dan Tolak' : 'Tolak Pengajuan', X, 'bahaya')}
      </div>
      {status === 'SCREENING' && alasanTidak && <p className="text-[11px] text-ink-muted">{alasanTidak}</p>}

      {konfirmasi && (
        <div role="alertdialog" aria-label="Konfirmasi perubahan status" className="rounded-2xl border border-line bg-cream/60 p-4">
          <p className="text-xs text-ink-light">{PESAN_KONFIRMASI[konfirmasi]}</p>
          <div className="mt-3 flex gap-2">
            <Tombol type="button" varian={konfirmasi === 'DITOLAK' ? 'bahaya' : 'utama'} memuat={memuat} onClick={() => jalankan(konfirmasi)}>
              {konfirmasi === 'DITOLAK' ? 'Ya, Tolak' : konfirmasi === 'DISETUJUI' ? 'Ya, Setujui' : 'Ya, Lanjutkan'}
            </Tombol>
            <Tombol type="button" varian="garis" onClick={() => setKonfirmasi(null)}>Batal</Tombol>
          </div>
        </div>
      )}
      {galat && <KotakGalat>{galat}</KotakGalat>}
      {pesan && <KotakSukses>{pesan}</KotakSukses>}
    </div>
  );
}
