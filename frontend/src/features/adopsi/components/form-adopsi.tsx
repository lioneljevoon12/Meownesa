'use client';

import { Lock, Send, TriangleAlert } from 'lucide-react';
import { useRef, useState } from 'react';
import { ApiError } from '@/lib/api';
import type { Kucing } from '@/features/kucing/types';
import { ajukanAdopsi, pesanGalat, type HasilPengajuan } from '../api';
import { MIN_FOTO_RUMAH } from '../berkas';
import { periksaIsian } from '../validasi';
import { PilihKucing } from './pilih-kucing';
import { SuksesPengajuan } from './sukses-pengajuan';
import { UnggahFotoRumah, UnggahKtp } from './unggah-berkas';

interface Props {
  kucing: Kucing[];
  awalId: number | null;
}

const kelasInput =
  'w-full rounded-xl border bg-cream/30 px-4 py-2.5 text-xs transition focus:border-magenta focus:outline-none focus:ring-2 focus:ring-magenta/20';

const KOMITMEN = [
  {
    judul: 'Pro Klinik Dokter Hewan:',
    isi: 'Bersedia membawa kucing ke dokter hewan/klinik jika kucing sakit dan memberikan vaksinasi tahunan secara rutin.',
  },
  {
    judul: 'Serah Terima Resmi:',
    isi: 'Bersedia kucing diantarkan ke rumah, menandatangani Surat Perjanjian Adopsi Resmi, dan foto serah terima bersama relawan.',
  },
  {
    judul: 'Follow-Up Berkala:',
    isi: 'Bersedia memberikan kabar update kondisi mingguan kepada CP Humas Jaga Satwa UNESA selama masa adaptasi.',
  },
];

function Langkah({ nomor, judul, children, akhir = false }: { nomor: number; judul: string; children: React.ReactNode; akhir?: boolean }) {
  return (
    <section className={akhir ? '' : 'border-b border-line pb-8'}>
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-magenta font-display text-xs font-bold text-white">{nomor}</span>
        <h3 className="font-display text-xl font-bold text-ink">{judul}</h3>
      </div>
      {children}
    </section>
  );
}

function Isian({ id, label, galat, petunjuk, children }: { id: string; label: string; galat?: string; petunjuk?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold text-ink">
        {label} <span className="text-coral">*</span>
      </label>
      {children}
      {petunjuk && !galat && <span className="mt-1 block text-[10px] text-ink-muted">{petunjuk}</span>}
      {galat && (
        <p id={`${id}-galat`} role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">
          {galat}
        </p>
      )}
    </div>
  );
}

/** Formulir pengajuan adopsi publik (prototipe apply.html), tanpa akun; berkas dikirim langsung ke backend. */
export function FormAdopsi({ kucing, awalId }: Props) {
  const [idKucing, setIdKucing] = useState<number | null>(awalId ?? kucing[0]?.id_kucing ?? null);
  const [nama, setNama] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [alamat, setAlamat] = useState('');
  const [ktp, setKtp] = useState<File | null>(null);
  const [fotoRumah, setFotoRumah] = useState<File[]>([]);
  const [komitmen, setKomitmen] = useState<boolean[]>(KOMITMEN.map(() => false));
  const [setuju, setSetuju] = useState(false);

  const [galat, setGalat] = useState<Record<string, string>>({});
  const [galatUmum, setGalatUmum] = useState<string | null>(null);
  const [kirim, setKirim] = useState(false);
  const [hasil, setHasil] = useState<(HasilPengajuan & { namaKucing: string }) | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const hapusGalat = (k: string) => setGalat((g) => (g[k] ? { ...g, [k]: '' } : g));

  function fokusPertama(g: Record<string, string>) {
    const urutan = ['id_kucing', 'nama_pemohon', 'nomor_whatsapp', 'email', 'alamat', 'ktp', 'foto_rumah', 'komitmen', 'persetujuan_data'];
    const pertama = urutan.find((k) => g[k]);
    if (!pertama) return;
    const peta: Record<string, string> = { id_kucing: 'cari-kucing', nama_pemohon: 'nama', nomor_whatsapp: 'whatsapp', email: 'email', alamat: 'alamat' };
    const el = peta[pertama] ? document.getElementById(peta[pertama]) : formRef.current?.querySelector(`[data-galat="${pertama}"]`);
    (el as HTMLElement | null)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (el as HTMLElement | null)?.focus?.({ preventScroll: true });
  }

  async function kirimForm(e: React.FormEvent) {
    e.preventDefault();
    if (kirim) return;

    const g = periksaIsian({ nama, whatsapp, email, alamat });
    if (idKucing === null) g.id_kucing = 'Pilih kucing yang ingin diadopsi.';
    if (!ktp) g.ktp = 'Wajib mengunggah foto KTP atau KTM Mahasiswa untuk keperluan verifikasi identitas adopter.';
    if (fotoRumah.length < MIN_FOTO_RUMAH) g.foto_rumah = `Wajib mengunggah minimal ${MIN_FOTO_RUMAH} foto kondisi asli tempat tinggal (saat ini: ${fotoRumah.length} foto).`;
    if (komitmen.some((k) => !k)) g.komitmen = 'Ketiga komitmen perawatan harus disetujui.';
    if (!setuju) g.persetujuan_data = 'Anda harus menyetujui pengolahan data pribadi untuk keperluan proses adopsi.';

    setGalat(g);
    setGalatUmum(null);
    if (Object.keys(g).length) {
      setGalatUmum('Beberapa isian belum lengkap. Periksa kolom yang ditandai.');
      fokusPertama(g);
      return;
    }

    setKirim(true);
    try {
      const k = kucing.find((x) => x.id_kucing === idKucing)!;
      const res = await ajukanAdopsi({
        id_kucing: k.id_kucing,
        nama_pemohon: nama.trim(),
        nomor_whatsapp: whatsapp.trim(),
        email: email.trim(),
        alamat: alamat.trim(),
        ktp: ktp!,
        fotoRumah,
      });
      setHasil({ ...res, namaKucing: k.nama_kucing });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        const dariServer: Record<string, string> = {};
        for (const [kunci, pesan] of Object.entries(err.errors)) dariServer[kunci] = pesan[0] ?? '';
        setGalat(dariServer);
        setGalatUmum('Pengajuan belum bisa diproses. Periksa kolom yang ditandai.');
        fokusPertama(dariServer);
      } else {
        setGalatUmum(pesanGalat(err));
      }
    } finally {
      setKirim(false);
    }
  }

  return (
    <>
      <form ref={formRef} onSubmit={kirimForm} noValidate className="flex flex-col gap-8">
        <Langkah nomor={1} judul="Pilih Kucing yang Ingin Diadopsi">
          <PilihKucing
            kucing={kucing}
            terpilihId={idKucing}
            onPilih={(id) => {
              setIdKucing(id);
              hapusGalat('id_kucing');
            }}
            galat={galat.id_kucing}
          />
        </Langkah>

        <Langkah nomor={2} judul="Identitas & Kontak Calon Adopter">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Isian id="nama" label="Nama Lengkap Sesuai KTP" galat={galat.nama_pemohon}>
                <input
                  id="nama"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    hapusGalat('nama_pemohon');
                  }}
                  aria-invalid={galat.nama_pemohon ? true : undefined}
                  aria-describedby={galat.nama_pemohon ? 'nama-galat' : undefined}
                  placeholder="Contoh: Budi Santoso"
                  className={`${kelasInput} ${galat.nama_pemohon ? 'border-coral' : 'border-line'}`}
                />
              </Isian>
            </div>

            <Isian id="whatsapp" label="Nomor WhatsApp Aktif" galat={galat.nomor_whatsapp} petunjuk="Digunakan tim Jaga Satwa untuk koordinasi screening & jadwal serah terima.">
              <input
                id="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(e.target.value);
                  hapusGalat('nomor_whatsapp');
                }}
                aria-invalid={galat.nomor_whatsapp ? true : undefined}
                aria-describedby={galat.nomor_whatsapp ? 'whatsapp-galat' : undefined}
                placeholder="Contoh: 081234567890"
                className={`${kelasInput} ${galat.nomor_whatsapp ? 'border-coral' : 'border-line'}`}
              />
            </Isian>

            <Isian id="email" label="Alamat Email Aktif" galat={galat.email}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                maxLength={150}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  hapusGalat('email');
                }}
                aria-invalid={galat.email ? true : undefined}
                aria-describedby={galat.email ? 'email-galat' : undefined}
                placeholder="Contoh: budi@gmail.com"
                className={`${kelasInput} ${galat.email ? 'border-coral' : 'border-line'}`}
              />
            </Isian>

            <div className="sm:col-span-2">
              <Isian id="alamat" label="Alamat Lengkap Tempat Tinggal (Domisili)" galat={galat.alamat}>
                <textarea
                  id="alamat"
                  rows={3}
                  autoComplete="street-address"
                  maxLength={500}
                  value={alamat}
                  onChange={(e) => {
                    setAlamat(e.target.value);
                    hapusGalat('alamat');
                  }}
                  aria-invalid={galat.alamat ? true : undefined}
                  aria-describedby={galat.alamat ? 'alamat-galat' : undefined}
                  placeholder="Contoh: Jl. Ketintang Madya No. 45, Gayungan, Surabaya"
                  className={`${kelasInput} leading-relaxed ${galat.alamat ? 'border-coral' : 'border-line'}`}
                />
              </Isian>
            </div>

            <div className="sm:col-span-2" data-galat="ktp">
              <UnggahKtp
                file={ktp}
                onUbah={(f) => {
                  setKtp(f);
                  hapusGalat('ktp');
                }}
                galat={galat.ktp}
              />
            </div>
          </div>
        </Langkah>

        <Langkah nomor={3} judul="Kondisi Hunian">
          <div data-galat="foto_rumah">
            <UnggahFotoRumah
              daftar={fotoRumah}
              onUbah={(f) => {
                setFotoRumah(f);
                hapusGalat('foto_rumah');
              }}
              galat={galat.foto_rumah}
            />
          </div>
        </Langkah>

        <Langkah nomor={4} judul="Komitmen Adopsi" akhir>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-cream/60 p-5" data-galat="komitmen">
            {KOMITMEN.map((k, i) => (
              <label key={k.judul} className="flex cursor-pointer select-none items-start gap-3">
                <input
                  type="checkbox"
                  checked={komitmen[i]}
                  onChange={(e) => {
                    setKomitmen((arr) => arr.map((v, j) => (j === i ? e.target.checked : v)));
                    hapusGalat('komitmen');
                  }}
                  className="mt-1 h-4 w-4 rounded accent-magenta"
                />
                <span className="text-xs leading-relaxed text-ink-light">
                  <strong className="font-semibold text-ink">{k.judul}</strong> {k.isi}
                </span>
              </label>
            ))}
            <label className="flex cursor-pointer select-none items-start gap-3 border-t border-line pt-3" data-galat="persetujuan_data">
              <input
                type="checkbox"
                checked={setuju}
                onChange={(e) => {
                  setSetuju(e.target.checked);
                  hapusGalat('persetujuan_data');
                }}
                className="mt-1 h-4 w-4 rounded accent-magenta"
              />
              <span className="text-xs leading-relaxed text-ink-light">
                <strong className="font-semibold text-ink">Persetujuan Data Pribadi:</strong> Saya menyetujui data pribadi dan berkas yang saya kirim diolah untuk proses adopsi, dan dihapus dari sistem 14 hari setelah pengajuan ditolak atau ditarik.
              </span>
            </label>
          </div>
          {(galat.komitmen || galat.persetujuan_data) && (
            <p role="alert" className="mt-2 text-[11px] font-semibold text-coral">
              {galat.komitmen || galat.persetujuan_data}
            </p>
          )}
        </Langkah>

        {galatUmum && (
          <div role="alert" className="flex items-start gap-2.5 rounded-2xl border border-coral/40 bg-coral-light p-4 text-xs font-semibold text-ink">
            <TriangleAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-coral" aria-hidden />
            <span>{galatUmum}</span>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <Lock className="h-3.5 w-3.5 flex-shrink-0" aria-hidden />
            <span>Data Anda aman dan hanya digunakan untuk keperluan verifikasi adopsi Jaga Satwa UNESA.</span>
          </p>
          <button
            type="submit"
            disabled={kirim || kucing.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-magenta px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-magenta-dark hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <Send className="h-4 w-4" aria-hidden />
            <span>{kirim ? 'Mengirim pengajuan…' : 'Kirim Pengajuan Adopsi'}</span>
          </button>
        </div>
      </form>

      {hasil && (
        <SuksesPengajuan namaKucing={hasil.namaKucing} nomor={hasil.pengajuan.nomor_pengajuan} kode={hasil.pengajuan.kode_tracking} gagalUnggah={hasil.gagalUnggah} />
      )}
    </>
  );
}
