'use client';

import { Download, KeyRound, ShieldCheck, ShieldOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { InputPassword, KotakGalat, Medan, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { konfirmasiDuaLangkah, nonaktifkanDuaLangkah, siapkanDuaLangkah, statusDuaLangkah, type StatusDuaLangkah } from '../api';
import { KartuAkun } from './kartu';

type Tahap = { nama: 'diam' } | { nama: 'password'; untuk: 'aktifkan' | 'nonaktifkan' } | { nama: 'pindai'; rahasia: string; uri: string } | { nama: 'cadangan'; kode: string[] };

/** Gambar QR dibuat di peramban dari uri_otpauth; rahasia tidak dikirim ke layanan pihak ketiga. */
function Qr({ uri }: { uri: string }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let batal = false;
    import('qrcode').then(({ default: QRCode }) =>
      QRCode.toDataURL(uri, { width: 192, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1a1a2e', light: '#ffffff' } }).then((u) => !batal && setSrc(u)),
    );
    return () => {
      batal = true;
    };
  }, [uri]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- data URL lokal, tidak ada yang perlu dioptimalkan
    <img src={src} alt="Kode QR untuk aplikasi autentikator" width={192} height={192} className="rounded-xl border border-line bg-white p-1" />
  ) : (
    <div className="h-48 w-48 animate-pulse rounded-xl bg-cream" aria-label="Membuat kode QR" />
  );
}

export function KartuDuaLangkah() {
  const [status, setStatus] = useState<StatusDuaLangkah | null>(null);
  const [tahap, setTahap] = useState<Tahap>({ nama: 'diam' });
  const [password, setPassword] = useState('');
  const [kode, setKode] = useState('');
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);
  const [sudahSimpan, setSudahSimpan] = useState(false);

  useEffect(() => {
    statusDuaLangkah().then(setStatus).catch((e) => setGalat(pesanSesi(e)));
  }, []);

  function batal() {
    setTahap({ nama: 'diam' });
    setPassword('');
    setKode('');
    setGalat(null);
  }

  async function jalankan(aksi: () => Promise<void>) {
    setMemuat(true);
    setGalat(null);
    try {
      await aksi();
    } catch (e) {
      setGalat(pesanSesi(e));
    } finally {
      setMemuat(false);
    }
  }

  const kirimPassword = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (tahap.nama !== 'password') return;
    if (tahap.untuk === 'aktifkan') {
      return jalankan(async () => {
        const r = await siapkanDuaLangkah(password);
        setPassword('');
        setKode('');
        setTahap({ nama: 'pindai', rahasia: r.rahasia, uri: r.uri_otpauth });
      });
    }
    return jalankan(async () => {
      setStatus(await nonaktifkanDuaLangkah(password, kode));
      batal();
    });
  };

  const kirimKonfirmasi = (ev: React.FormEvent) => {
    ev.preventDefault();
    return jalankan(async () => {
      const r = await konfirmasiDuaLangkah(kode);
      setStatus({ aktif: r.aktif, diaktifkan_pada: r.diaktifkan_pada, sisa_kode_cadangan: r.sisa_kode_cadangan });
      setKode('');
      setSudahSimpan(false);
      // Kode cadangan hanya tampil sekali: simpan di state sampai pengguna menutupnya.
      setTahap({ nama: 'cadangan', kode: r.kode_cadangan });
    });
  };

  function unduh(kodeCadangan: string[]) {
    const isi = ['Kode cadangan MeowNesa', 'Tiap kode hanya berlaku sekali. Simpan di tempat aman.', '', ...kodeCadangan, ''].join('\n');
    const url = URL.createObjectURL(new Blob([isi], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kode-cadangan-meownesa.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <KartuAkun ikon={ShieldCheck} judul="Verifikasi Dua Langkah" deskripsi="Opsional, tetapi disarankan. Selain password, login meminta kode 6 digit dari aplikasi autentikator di ponsel Anda.">
      {!status && !galat && <p className="text-xs text-ink-muted">Memuat status…</p>}
      {galat && tahap.nama === 'diam' && <KotakGalat>{galat}</KotakGalat>}

      {status && tahap.nama === 'diam' && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line p-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              Status
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.aktif ? 'bg-emerald-50 text-emerald-700' : 'bg-cream text-ink-muted'}`}>{status.aktif ? 'Aktif' : 'Belum aktif'}</span>
            </p>
            {status.aktif && <p className="mt-0.5 text-[11px] text-ink-muted">Sisa kode cadangan: {status.sisa_kode_cadangan}</p>}
          </div>
          {status.aktif ? (
            <Tombol type="button" varian="bahaya" ikon={ShieldOff} onClick={() => setTahap({ nama: 'password', untuk: 'nonaktifkan' })}>
              Nonaktifkan
            </Tombol>
          ) : (
            <Tombol type="button" ikon={ShieldCheck} onClick={() => setTahap({ nama: 'password', untuk: 'aktifkan' })}>
              Aktifkan
            </Tombol>
          )}
        </div>
      )}

      {tahap.nama === 'password' && (
        <form onSubmit={kirimPassword} className="flex max-w-md flex-col gap-4" noValidate>
          <p className="text-xs text-ink-light">{tahap.untuk === 'aktifkan' ? 'Konfirmasi password Anda untuk mulai menyiapkan.' : 'Masukkan password dan satu kode (dari aplikasi atau kode cadangan) untuk mematikan verifikasi dua langkah.'}</p>
          <Medan id="2fa-password" label="Password Saat Ini">
            {(kelas, id) => <InputPassword id={id} value={password} onChange={setPassword} autoComplete="current-password" kelas={kelas} disabled={memuat} />}
          </Medan>
          {tahap.untuk === 'nonaktifkan' && (
            <Medan id="2fa-kode-matikan" label="Kode Verifikasi" ikon={KeyRound}>
              {(kelas, id) => <input id={id} value={kode} onChange={(e) => setKode(e.target.value)} autoComplete="one-time-code" maxLength={20} placeholder="123456" disabled={memuat} className={`${kelas} font-mono tracking-widest`} />}
            </Medan>
          )}
          {galat && <KotakGalat>{galat}</KotakGalat>}
          <div className="flex gap-2">
            <Tombol type="submit" varian={tahap.untuk === 'nonaktifkan' ? 'bahaya' : 'utama'} memuat={memuat} disabled={!password || (tahap.untuk === 'nonaktifkan' && !kode.trim())}>
              {tahap.untuk === 'aktifkan' ? 'Lanjut' : 'Nonaktifkan'}
            </Tombol>
            <Tombol type="button" varian="garis" onClick={batal} disabled={memuat}>Batal</Tombol>
          </div>
        </form>
      )}

      {tahap.nama === 'pindai' && (
        <form onSubmit={kirimKonfirmasi} className="flex flex-col gap-5 sm:flex-row" noValidate>
          <div className="flex flex-col items-center gap-2">
            <Qr uri={tahap.uri} />
            <p className="text-[11px] text-ink-muted">Pindai dengan aplikasi autentikator</p>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <div>
              <p className="text-xs font-bold text-ink">Tidak bisa memindai? Ketik kunci ini</p>
              <code className="mt-1.5 block select-all break-all rounded-xl bg-cream px-3 py-2 font-mono text-xs tracking-wider text-ink">{tahap.rahasia}</code>
              <CopyButton teks={tahap.rahasia} label="Salin Kunci" />
            </div>
            <Medan id="2fa-kode" label="Kode 6 digit dari aplikasi" ikon={KeyRound}>
              {(kelas, id) => <input id={id} value={kode} onChange={(e) => setKode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" disabled={memuat} className={`${kelas} font-mono tracking-widest`} />}
            </Medan>
            {galat && <KotakGalat>{galat}</KotakGalat>}
            <div className="flex gap-2">
              <Tombol type="submit" memuat={memuat} disabled={kode.length !== 6}>Aktifkan</Tombol>
              <Tombol type="button" varian="garis" onClick={batal} disabled={memuat}>Batal</Tombol>
            </div>
          </div>
        </form>
      )}

      {tahap.nama === 'cadangan' && (
        <div className="flex flex-col gap-4">
          <div role="status" className="rounded-xl border border-sun bg-sun/15 p-3 text-xs font-semibold text-ink">
            Verifikasi dua langkah aktif. Simpan kode cadangan ini sekarang: hanya tampil sekali, dan tiap kode berlaku satu kali bila perangkat autentikator hilang.
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Kode cadangan">
            {tahap.kode.map((k) => (
              <li key={k} className="select-all rounded-xl bg-cream px-3 py-2 text-center font-mono text-xs tracking-wider text-ink">{k}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <CopyButton teks={tahap.kode.join('\n')} label="Salin Semua" />
            <button type="button" onClick={() => unduh(tahap.kode)} className="mt-3 flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-[11px] font-bold text-magenta shadow-sm transition hover:bg-magenta-50">
              <Download className="h-3.5 w-3.5" aria-hidden /> Unduh .txt
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-ink">
            <input type="checkbox" checked={sudahSimpan} onChange={(e) => setSudahSimpan(e.target.checked)} className="h-4 w-4 accent-magenta" />
            Saya sudah menyimpan kode cadangan
          </label>
          <Tombol type="button" disabled={!sudahSimpan} onClick={batal} className="self-start">Selesai</Tombol>
        </div>
      )}
    </KartuAkun>
  );
}
