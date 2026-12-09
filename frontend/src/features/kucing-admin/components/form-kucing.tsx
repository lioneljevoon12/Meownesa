'use client';

import { Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, Medan, Tombol } from '@/components/form-ui';
import type { Kampus, Lokasi } from '@/features/kucing/types';
import { ApiError } from '@/lib/api';
import { buatKucing, jadikanUtama, ubahKucing, unggahFoto, type BodyKucing } from '../aksi';
import { batasLahirTertua, hariIniWib } from '../helpers';
import { KELOMPOK_USIA, STATUS_STERIL, type IsianKucing, type KucingAdminDetail } from '../types';
import { LencanaStatus } from './lencana-status';
import { PemilihFoto } from './pemilih-foto';

interface Props {
  kampus: Kampus[];
  lokasi: Lokasi[];
  /** Kosong = menambah kucing baru. */
  kucing?: KucingAdminDetail;
}

const STATUS_BISA_DIPILIH = ['Terdata', 'Tersedia'];

function isianAwal(k: KucingAdminDetail | undefined, lokasi: Lokasi[]): IsianKucing {
  const idLokasi = k?.lokasi?.id_lokasi;
  return {
    nama_kucing: k?.nama_kucing ?? '',
    kode_kucing: k?.kode_kucing ?? '',
    id_kampus: String(k?.lokasi?.id_kampus ?? (idLokasi ? lokasi.find((l) => l.id_lokasi === idLokasi)?.id_kampus : '') ?? ''),
    id_lokasi: idLokasi ? String(idLokasi) : '',
    jenis_kelamin: k?.jenis_kelamin ?? '',
    kelompok_usia: k?.kelompok_usia ?? '',
    warna_bulu: k?.warna_bulu ?? '',
    perkiraan_tanggal_lahir: k?.perkiraan_tanggal_lahir ?? '',
    status_steril: k?.status_steril ?? 'Tidak Diketahui',
    status_kucing: k?.status_kucing ?? 'Terdata',
    deskripsi: k?.deskripsi ?? '',
    konfirmasi_sehat: false,
  };
}

const kosongJadiNull = (v: string) => (v.trim() === '' ? null : v.trim());

export function FormKucing({ kampus, lokasi, kucing }: Props) {
  const router = useRouter();
  const ubah = !!kucing;
  const [f, setF] = useState<IsianKucing>(() => isianAwal(kucing, lokasi));
  const [berkas, setBerkas] = useState<File[]>([]);
  const [utama, setUtama] = useState(0);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<ApiError | null>(null);
  const [umum, setUmum] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [fotoGagal, setFotoGagal] = useState<{ id: number; pesan: string[] } | null>(null);

  const set = <K extends keyof IsianKucing>(k: K, v: IsianKucing[K]) => setF((s) => ({ ...s, [k]: v }));
  const lokasiKampus = lokasi.filter((l) => String(l.id_kampus) === f.id_kampus);
  const statusSekarang = kucing?.status_kucing;
  const statusTerkunci = ubah && !STATUS_BISA_DIPILIH.includes(statusSekarang ?? '');
  const naikKeTersedia = f.status_kucing === 'Tersedia' && statusSekarang !== 'Tersedia';
  const [lokal, setLokal] = useState<Record<string, string>>({});
  const err = (n: string) => lokal[n] ?? galat?.field(n);

  function bentukBody(): BodyKucing {
    const body: BodyKucing = {
      nama_kucing: f.nama_kucing.trim(),
      id_lokasi: Number(f.id_lokasi),
      jenis_kelamin: f.jenis_kelamin,
      kelompok_usia: kosongJadiNull(f.kelompok_usia),
      warna_bulu: kosongJadiNull(f.warna_bulu),
      perkiraan_tanggal_lahir: kosongJadiNull(f.perkiraan_tanggal_lahir),
      status_steril: f.status_steril,
      deskripsi: kosongJadiNull(f.deskripsi),
    };
    if (!statusTerkunci) body.status_kucing = f.status_kucing;
    if (naikKeTersedia) body.konfirmasi_sehat = f.konfirmasi_sehat;
    // Kode kosong saat menambah = dibuat otomatis dari lokasi.
    if (ubah) body.kode_kucing = f.kode_kucing.trim();
    else if (f.kode_kucing.trim()) body.kode_kucing = f.kode_kucing.trim();
    return body;
  }

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    const kurang: Record<string, string> = {};
    if (!f.nama_kucing.trim()) kurang.nama_kucing = 'Nama kucing wajib diisi.';
    if (!f.id_lokasi) kurang.id_lokasi = 'Pilih kampus dan lokasi kucing.';
    if (!f.jenis_kelamin) kurang.jenis_kelamin = 'Pilih jenis kelamin.';
    if (ubah && !f.kode_kucing.trim()) kurang.kode_kucing = 'Kode kucing tidak boleh kosong.';
    setLokal(kurang);
    if (Object.keys(kurang).length) {
      setGalat(null);
      setUmum('Periksa isian yang ditandai.');
      return;
    }
    setMemuat(true);
    setGalat(null);
    setUmum(null);
    setBerhasil(null);
    setFotoGagal(null);

    try {
      if (kucing) {
        const res = await ubahKucing(kucing.id_kucing, bentukBody());
        setBerhasil(res.message ?? 'Data kucing berhasil diperbarui.');
        set('konfirmasi_sehat', false);
        router.refresh();
        return;
      }

      const dibuat = await buatKucing(bentukBody());
      const id = dibuat.data.id_kucing;
      const gagal: string[] = [];
      let idUtama: number | null = null;

      for (let i = 0; i < berkas.length; i++) {
        try {
          const foto = await unggahFoto(id, berkas[i]);
          if (i === utama) idUtama = foto.data.id_foto_kucing;
        } catch (er) {
          gagal.push(`${berkas[i].name}: ${er instanceof ApiError ? (er.field('foto') ?? er.message) : 'gagal diunggah.'}`);
        }
      }
      // Foto pertama yang berhasil naik otomatis menjadi utama di backend; ubah hanya bila pilihan lain.
      if (idUtama !== null) await jadikanUtama(id, idUtama).catch(() => undefined);

      if (gagal.length) {
        setFotoGagal({ id, pesan: gagal });
        setBerhasil(dibuat.message ?? 'Data kucing tersimpan.');
        return;
      }
      router.push(`/admin/kucing/${id}?baru=1`);
    } catch (er) {
      if (er instanceof ApiError) {
        setGalat(er);
        setUmum(Object.keys(er.errors).length ? 'Periksa isian yang ditandai.' : er.message);
      } else setUmum('Data gagal disimpan. Coba lagi.');
    } finally {
      setMemuat(false);
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Medan id="nama" label="Nama Kucing" galat={err('nama_kucing')}>
          {(k, id) => <input id={id} value={f.nama_kucing} onChange={(e) => set('nama_kucing', e.target.value)} required maxLength={100} placeholder="Contoh: Mochi" aria-invalid={!!err('nama_kucing') || undefined} aria-describedby={err('nama_kucing') ? `${id}-galat` : undefined} className={k} />}
        </Medan>
        <Medan id="kode" label={ubah ? 'Kode Kucing' : 'Kode Kucing (opsional)'} galat={err('kode_kucing')} petunjuk={ubah ? 'Dipakai di kalung dan laporan. Ubah hanya bila salah input.' : 'Kosongkan agar dibuat otomatis dari lokasi, mis. KTT-014.'}>
          {(k, id) => <input id={id} value={f.kode_kucing} onChange={(e) => set('kode_kucing', e.target.value.toUpperCase())} maxLength={30} placeholder="KTT-014" aria-invalid={!!err('kode_kucing') || undefined} aria-describedby={err('kode_kucing') ? `${id}-galat` : undefined} className={`${k} font-mono`} />}
        </Medan>

        <Medan id="kampus" label="Kampus">
          {(k, id) => (
            <select id={id} value={f.id_kampus} onChange={(e) => setF((s) => ({ ...s, id_kampus: e.target.value, id_lokasi: '' }))} required className={k}>
              <option value="">Pilih kampus</option>
              {kampus.map((c) => <option key={c.id_kampus} value={c.id_kampus}>{c.nama_kampus}</option>)}
            </select>
          )}
        </Medan>
        <Medan id="lokasi" label="Lokasi atau Gedung" galat={err('id_lokasi')}>
          {(k, id) => (
            <select id={id} value={f.id_lokasi} onChange={(e) => set('id_lokasi', e.target.value)} required disabled={!f.id_kampus} aria-invalid={!!err('id_lokasi') || undefined} aria-describedby={err('id_lokasi') ? `${id}-galat` : undefined} className={k}>
              <option value="">{f.id_kampus ? 'Pilih lokasi' : 'Pilih kampus dahulu'}</option>
              {lokasiKampus.map((l) => <option key={l.id_lokasi} value={l.id_lokasi}>{l.nama_lokasi}</option>)}
            </select>
          )}
        </Medan>

        <Medan id="gender" label="Jenis Kelamin" galat={err('jenis_kelamin')}>
          {(k, id) => (
            <select id={id} value={f.jenis_kelamin} onChange={(e) => set('jenis_kelamin', e.target.value)} required aria-invalid={!!err('jenis_kelamin') || undefined} aria-describedby={err('jenis_kelamin') ? `${id}-galat` : undefined} className={k}>
              <option value="">Pilih</option>
              <option value="Betina">Betina</option>
              <option value="Jantan">Jantan</option>
            </select>
          )}
        </Medan>
        <Medan id="warna" label="Warna Bulu" galat={err('warna_bulu')}>
          {(k, id) => <input id={id} value={f.warna_bulu} onChange={(e) => set('warna_bulu', e.target.value)} maxLength={60} placeholder="Contoh: Calico, oranye belang" className={k} />}
        </Medan>

        <Medan id="lahir" label="Perkiraan Tanggal Lahir" galat={err('perkiraan_tanggal_lahir')} petunjuk="Usia dihitung dari sini. Kosongkan bila tidak diketahui.">
          {(k, id) => <input id={id} type="date" value={f.perkiraan_tanggal_lahir} max={hariIniWib()} min={batasLahirTertua()} onChange={(e) => set('perkiraan_tanggal_lahir', e.target.value)} className={k} />}
        </Medan>
        <Medan id="kelompok" label="Kelompok Usia" galat={err('kelompok_usia')}>
          {(k, id) => (
            <select id={id} value={f.kelompok_usia} onChange={(e) => set('kelompok_usia', e.target.value)} className={k}>
              <option value="">Belum ditentukan</option>
              {KELOMPOK_USIA.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          )}
        </Medan>

        <Medan id="steril" label="Status Sterilisasi" galat={err('status_steril')}>
          {(k, id) => (
            <select id={id} value={f.status_steril} onChange={(e) => set('status_steril', e.target.value)} className={k}>
              {STATUS_STERIL.map((s) => <option key={s} value={s}>{s === 'Sudah' ? 'Sudah steril' : s === 'Belum' ? 'Belum steril' : 'Belum diketahui'}</option>)}
            </select>
          )}
        </Medan>
        <Medan
          id="status"
          label="Status Kucing"
          galat={err('status_kucing')}
          petunjuk={statusTerkunci ? 'Status ini diubah lewat Tandai Status atau alur adopsi, bukan dari formulir ini.' : 'Hilang dan Almarhum ditandai dari halaman kucing, dengan tanggal dan alasan.'}
        >
          {(k, id) =>
            statusTerkunci ? (
              <div className="py-2"><LencanaStatus status={statusSekarang!} /></div>
            ) : (
              <select id={id} value={f.status_kucing} onChange={(e) => set('status_kucing', e.target.value)} aria-invalid={!!err('status_kucing') || undefined} aria-describedby={err('status_kucing') ? `${id}-galat` : undefined} className={k}>
                <option value="Terdata">Terdata (di kampus)</option>
                <option value="Tersedia">Tersedia (siap diadopsi)</option>
              </select>
            )
          }
        </Medan>

        {naikKeTersedia && (
          <div className="sm:col-span-2">
            <label className="flex items-start gap-2.5 rounded-xl border border-sun-dark/40 bg-sun-light/60 p-3 text-xs text-ink">
              <input type="checkbox" checked={f.konfirmasi_sehat} onChange={(e) => set('konfirmasi_sehat', e.target.checked)} className="mt-0.5 h-4 w-4 accent-magenta" />
              <span><strong>Kucing sehat dan siap diadopsi.</strong> Wajib dicentang. Kucing hanya dapat berstatus Tersedia bila sudah steril dan dinyatakan sehat oleh admin.</span>
            </label>
            {err('konfirmasi_sehat') && <p role="alert" className="mt-1.5 text-[11px] font-semibold text-coral">Centang konfirmasi bahwa kucing sehat dan siap diadopsi.</p>}
          </div>
        )}

        <div className="sm:col-span-2">
          <Medan id="deskripsi" label="Deskripsi dan Ciri Khusus" galat={err('deskripsi')} petunjuk="Tampil di katalog publik. Hindari data pribadi.">
            {(k, id) => <textarea id={id} rows={3} value={f.deskripsi} onChange={(e) => set('deskripsi', e.target.value)} maxLength={2000} placeholder="Contoh: Ramah, suka dielus di area dagu, sering bermain di selasar." className={k} />}
          </Medan>
        </div>

        {!ubah && (
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-xs font-bold text-ink">Foto Kucing</p>
            <PemilihFoto berkas={berkas} onUbah={setBerkas} utama={utama} onUtama={setUtama} disabled={memuat} />
          </div>
        )}
      </div>

      {umum && <KotakGalat>{umum}</KotakGalat>}
      {berhasil && !fotoGagal && <p role="status" className="text-xs font-semibold text-emerald-700">{berhasil}</p>}
      {fotoGagal && (
        <div role="alert" className="rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs text-coral">
          <p className="font-bold">Data kucing tersimpan, tetapi sebagian foto gagal diunggah.</p>
          <ul className="mt-1 list-disc pl-4">{fotoGagal.pesan.map((p) => <li key={p}>{p}</li>)}</ul>
          <Link href={`/admin/kucing/${fotoGagal.id}`} className="mt-2 inline-block font-bold underline">Buka halaman kucing untuk mengunggah ulang</Link>
        </div>
      )}

      <div className="flex items-center justify-end gap-2.5 border-t border-line pt-4">
        <Link href="/admin/kucing" className="rounded-xl border border-line px-4 py-3 text-xs font-bold text-ink transition hover:bg-cream">Batal</Link>
        <Tombol type="submit" ikon={Save} memuat={memuat} disabled={!!fotoGagal}>{ubah ? 'Simpan Perubahan' : berkas.length ? 'Simpan dan Unggah Foto' : 'Simpan Data Kucing'}</Tombol>
      </div>
    </form>
  );
}
