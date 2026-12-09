'use client';

import { CircleCheck, CircleX, ExternalLink, Mail, MessageCircle, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { kirimEmail, tandaiWhatsApp } from '../aksi';
import type { Notifikasi, StatusNotifikasi } from '../types';

const LENCANA: Record<StatusNotifikasi, { teks: string; kelas: string }> = {
  PENDING: { teks: 'Menunggu', kelas: 'bg-sun/25 text-ink' },
  TERKIRIM: { teks: 'Terkirim', kelas: 'bg-emerald-50 text-emerald-700' },
  GAGAL: { teks: 'Gagal', kelas: 'bg-coral/15 text-coral' },
};

const tanggal = (iso: string | null, denganJam = true) =>
  iso
    ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', ...(denganJam ? { hour: '2-digit', minute: '2-digit' } : {}), timeZone: 'Asia/Jakarta' }).format(new Date(iso))
    : '-';

/** Tautan wa.me dari backend hanya dibuka bila memang berawalan https://wa.me/ (jangan percaya begitu saja). */
const tautanWaSah = (t: string | null) => (t && t.startsWith('https://wa.me/') ? t : null);

function Baris({ n }: { n: Notifikasi }) {
  const router = useRouter();
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [catatan, setCatatan] = useState('');
  const [buka, setBuka] = useState(false);
  const l = LENCANA[n.status_pengiriman];
  const wa = n.kanal === 'WhatsApp';
  const tautan = tautanWaSah(n.tautan_whatsapp);

  async function jalankan(aksi: () => Promise<unknown>) {
    setSibuk(true);
    setGalat(null);
    try {
      await aksi();
      router.refresh();
    } catch (e) {
      setGalat(pesanSesi(e));
    } finally {
      setSibuk(false);
    }
  }

  return (
    <li className="rounded-2xl border border-line bg-white p-4 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${wa ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
            {wa ? <MessageCircle className="h-4 w-4" aria-hidden /> : <Mail className="h-4 w-4" aria-hidden />}
          </span>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
              {n.jenis_notifikasi}
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${l.kelas}`}>{l.teks}</span>
              <span className="text-[11px] font-semibold text-ink-muted">{n.kanal}</span>
            </p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              {n.penerima ? `${n.penerima.nama} · ${n.penerima.nomor_pengajuan}` : 'Akun pengguna'} · dibuat {tanggal(n.dibuat_pada)}
              {n.status_pengiriman === 'TERKIRIM' && n.tanggal_dikirim ? ` · terkirim ${tanggal(`${n.tanggal_dikirim}T00:00:00+07:00`, false)}` : ''}
              {n.percobaan > 0 ? ` · ${n.percobaan}× percobaan` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!wa && n.status_pengiriman !== 'TERKIRIM' && (
            <Tombol type="button" ikon={Send} memuat={sibuk} onClick={() => jalankan(() => kirimEmail(n.id_notifikasi))} className="px-3 py-2">
              {n.status_pengiriman === 'GAGAL' ? 'Coba Lagi' : 'Kirim Email'}
            </Tombol>
          )}
          {wa && tautan && (
            <a href={tautan} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white shadow-md transition hover:bg-emerald-700">
              <ExternalLink className="h-4 w-4" aria-hidden /> Buka WhatsApp
            </a>
          )}
          <button type="button" onClick={() => setBuka((b) => !b)} aria-expanded={buka} className="rounded-xl border border-line px-3 py-2 text-xs font-bold text-ink-light hover:bg-cream">
            {buka ? 'Tutup Pesan' : 'Lihat Pesan'}
          </button>
        </div>
      </div>

      {buka && <p className="mt-3 whitespace-pre-line rounded-xl bg-cream px-3.5 py-3 text-xs leading-relaxed text-ink">{n.isi_pesan}</p>}

      {n.catatan_galat && n.status_pengiriman === 'GAGAL' && <p className="mt-3 text-[11px] font-semibold text-coral">Galat: {n.catatan_galat}</p>}

      {wa && n.status_pengiriman !== 'TERKIRIM' && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-[11px] font-bold text-ink-muted">Setelah mengirim lewat WhatsApp, laporkan hasilnya:</span>
          <input
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            maxLength={255}
            placeholder="Catatan (opsional)"
            aria-label="Catatan hasil pengiriman"
            className="min-w-0 flex-1 rounded-xl border border-line bg-cream/30 px-3 py-2 text-xs focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20"
          />
          <Tombol type="button" varian="garis" ikon={CircleCheck} disabled={sibuk} onClick={() => jalankan(() => tandaiWhatsApp(n.id_notifikasi, 'TERKIRIM', catatan.trim()))} className="px-3 py-2">
            Terkirim
          </Tombol>
          <Tombol type="button" varian="bahaya" ikon={CircleX} disabled={sibuk} onClick={() => jalankan(() => tandaiWhatsApp(n.id_notifikasi, 'GAGAL', catatan.trim()))} className="px-3 py-2">
            Gagal
          </Tombol>
        </div>
      )}

      {galat && <div className="mt-3"><KotakGalat>{galat}</KotakGalat></div>}
    </li>
  );
}

export function DaftarNotifikasi({ notifikasi }: { notifikasi: Notifikasi[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {notifikasi.map((n) => <Baris key={n.id_notifikasi} n={n} />)}
    </ul>
  );
}
