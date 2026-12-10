import type { Metadata } from 'next';
import { ArrowLeft, Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { wajibPeran } from '@/lib/sesi';
import { tanggalPanjang } from '@/lib/format';
import { CatPhoto } from '@/features/kucing/components/cat-photo';
import { catatanPengajuan, detailPengajuan, detailSerahTerima } from '@/features/adopsi-admin/api';
import { AksiStatus } from '@/features/adopsi-admin/components/aksi-status';
import { CatatanPengajuanPanel } from '@/features/adopsi-admin/components/catatan-pengajuan';
import { FormScreening } from '@/features/adopsi-admin/components/form-screening';
import { LencanaPengajuan } from '@/features/adopsi-admin/components/lencana-pengajuan';
import { FormSerahTerima, PanelSerahTerima } from '@/features/adopsi-admin/components/serah-terima';
import { TombolBerkas } from '@/features/adopsi-admin/components/tombol-berkas';
import { tautanWhatsApp } from '@/features/adopsi-admin/helpers';

export const metadata: Metadata = { title: 'Review Pengajuan Adopsi' };

const kartu = 'rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8';

function waktu(iso: string | null) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso));
}

export default async function HalamanPengajuan({ params }: { params: Promise<{ id: string }> }) {
  const profil = await wajibPeran(['admin']);
  const { id } = await params;

  const p = await detailPengajuan(id);
  if (!p) notFound();

  const [catatan, st] = await Promise.all([catatanPengajuan(p.id_pengajuan), p.serah_terima ? detailSerahTerima(p.serah_terima.id_serah_terima) : Promise.resolve(null)]);
  const wa = tautanWhatsApp(p.nomor_whatsapp);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <Link href="/admin/adopsi" className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted hover:text-magenta"><ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Kembali ke antrean</Link>

      <section className={kartu}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-sm font-bold text-magenta">{p.nomor_pengajuan}</p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-ink">Review Berkas Calon Adopter</h2>
            <p className="mt-0.5 text-xs text-ink-muted">Diajukan {tanggalPanjang(p.tanggal_pengajuan)}</p>
          </div>
          <LencanaPengajuan status={p.status_pengajuan} />
        </div>

        {p.data_dihapus && (
          <p role="status" className="mt-4 rounded-xl border border-line-dark bg-cream-dark p-3 text-xs font-semibold text-ink-light">
            Data pribadi pemohon sudah dihapus sesuai kebijakan retensi. Catatan baru tidak dapat ditambahkan.
          </p>
        )}
        {!p.data_dihapus && p.akan_dihapus_pada && (
          <p className="mt-4 rounded-xl border border-sun-dark/30 bg-sun-light/60 p-3 text-xs text-ink-light">Data pribadi pemohon dijadwalkan dihapus pada {tanggalPanjang(p.akan_dihapus_pada)}.</p>
        )}

        {p.kucing && (
          <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-line bg-cream/70 p-4">
            <div className="flex items-center gap-3">
              <CatPhoto src={p.kucing.foto_utama} alt={p.kucing.nama_kucing} className="h-14 w-14 rounded-xl border border-line" />
              <div>
                <span className="block text-[11px] font-bold text-ink-muted">Kucing diajukan</span>
                <Link href={`/admin/kucing/${p.kucing.id_kucing}`} className="font-display text-base font-extrabold text-ink hover:text-magenta">{p.kucing.nama_kucing}</Link>
                <span className="block font-mono text-[11px] text-ink-muted">{p.kucing.kode_kucing} · {p.kucing.status_kucing}</span>
              </div>
            </div>
            {p.kode_tracking && (
              <div className="text-right">
                <span className="block text-[11px] text-ink-muted">Kode tracking pemohon</span>
                <span className="rounded bg-sun/40 px-2 py-0.5 font-mono text-xs font-extrabold text-ink">{p.kode_tracking}</span>
              </div>
            )}
          </div>
        )}

        <h3 className="mb-3 mt-6 border-b border-line pb-1.5 font-display text-sm font-bold text-ink">Identitas dan kontak</h3>
        <dl className="grid gap-4 rounded-xl border border-line bg-cream/40 p-4 text-xs sm:grid-cols-2">
          <div><dt className="text-[11px] text-ink-muted">Nama lengkap</dt><dd className="mt-0.5 font-semibold text-ink">{p.nama_pemohon}</dd></div>
          <div>
            <dt className="text-[11px] text-ink-muted">WhatsApp</dt>
            <dd className="mt-0.5">
              {p.nomor_whatsapp ? (
                wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-magenta hover:underline"><Phone className="h-3 w-3" aria-hidden /> {p.nomor_whatsapp}</a> : <span className="text-ink">{p.nomor_whatsapp}</span>
              ) : '—'}
            </dd>
          </div>
          <div><dt className="text-[11px] text-ink-muted">Email</dt><dd className="mt-0.5 inline-flex items-center gap-1 text-ink"><Mail className="h-3 w-3 text-ink-muted" aria-hidden /> {p.email ?? '—'}</dd></div>
          <div className="sm:col-span-2"><dt className="text-[11px] text-ink-muted">Alamat domisili</dt><dd className="mt-0.5 flex items-start gap-1 leading-relaxed text-ink"><MapPin className="mt-0.5 h-3 w-3 flex-shrink-0 text-ink-muted" aria-hidden /> {p.alamat ?? '—'}</dd></div>
        </dl>
      </section>

      <section className={kartu} aria-labelledby="judul-tindakan">
        <h3 id="judul-tindakan" className="font-display text-base font-extrabold text-ink">Keputusan</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Hanya perpindahan status yang sah yang tersedia.</p>
        <AksiStatus idPengajuan={p.id_pengajuan} status={p.status_pengajuan} screening={p.screening} />
      </section>

      <section className={kartu} aria-labelledby="judul-lampiran">
        <h3 id="judul-lampiran" className="font-display text-base font-extrabold text-ink">Lampiran</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">KTP dan foto rumah adalah data pribadi. Dibuka lewat permintaan berotorisasi dan setiap pembukaan tercatat di audit log.</p>
        {p.lampiran.length === 0 ? (
          <p className="text-xs text-ink-muted">{p.data_dihapus ? 'Lampiran sudah dihapus sesuai kebijakan retensi.' : 'Tidak ada lampiran.'}</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {p.lampiran.map((l) => (
              <li key={l.id_lampiran} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-cream/40 p-3">
                <span className="text-xs font-bold text-ink">{l.jenis_lampiran}</span>
                <TombolBerkas path={`admin/adopsi/${p.id_pengajuan}/lampiran/${l.id_lampiran}`} label="Lihat" ikon="lihat" />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={kartu} aria-labelledby="judul-screening">
        <h3 id="judul-screening" className="font-display text-base font-extrabold text-ink">Evaluasi Kelayakan</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Empat kriteria baku Jaga Satwa. Dapat diisi saat pengajuan berstatus Sedang Diperiksa.</p>
        <FormScreening idPengajuan={p.id_pengajuan} screening={p.screening} bisaUbah={p.status_pengajuan === 'SCREENING'} />
      </section>

      {p.status_pengajuan === 'DISETUJUI' && p.kucing && (
        <section className={kartu} aria-labelledby="judul-serah">
          <h3 id="judul-serah" className="font-display text-base font-extrabold text-ink">Serah Terima</h3>
          <p className="mb-4 mt-0.5 text-xs text-ink-muted">Catat setelah kucing benar-benar diserahkan kepada adopter.</p>
          <FormSerahTerima idPengajuan={p.id_pengajuan} namaKucing={p.kucing.nama_kucing} namaPemohon={p.nama_pemohon} />
        </section>
      )}

      {st && (
        <section className={kartu} aria-labelledby="judul-st">
          <h3 id="judul-st" className="font-display text-base font-extrabold text-ink">Serah Terima Tercatat</h3>
          <div className="mt-4"><PanelSerahTerima st={st} /></div>
        </section>
      )}

      <section className={kartu} aria-labelledby="judul-catatan">
        <h3 id="judul-catatan" className="font-display text-base font-extrabold text-ink">Catatan Internal dan Kunjungan Rumah</h3>
        <p className="mb-4 mt-0.5 text-xs text-ink-muted">Hanya terlihat oleh admin.</p>
        <CatatanPengajuanPanel idPengajuan={p.id_pengajuan} catatan={catatan} idPengguna={profil.id_user} terkunci={p.data_dihapus} />
      </section>

      <section className={kartu} aria-labelledby="judul-notif">
        <h3 id="judul-notif" className="mb-4 font-display text-base font-extrabold text-ink">Pesan ke Pemohon</h3>
        {p.notifikasi.length === 0 ? (
          <p className="text-xs text-ink-muted">Belum ada pesan.</p>
        ) : (
          <ul className="flex flex-col gap-2 text-xs">
            {p.notifikasi.map((n, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-cream/40 px-3 py-2">
                <span className="font-semibold text-ink">{n.jenis_notifikasi} <span className="font-normal text-ink-muted">· {n.kanal}</span></span>
                <span className="text-[11px] text-ink-muted">{n.status_pengiriman} · {waktu(n.dibuat_pada)}</span>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/notifikasi" className="mt-3 inline-block text-xs font-bold text-magenta hover:underline">Buka pusat notifikasi</Link>
      </section>
    </div>
  );
}
