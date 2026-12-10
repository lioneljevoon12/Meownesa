/**
 * Sinkronisasi mode lapangan: KIRIM antrean tulis lebih dulu, baru TARIK perubahan, supaya hasil tarikan sudah memuat
 * catatan yang baru dikirim. Pemanggilan lewat proxy ber-cookie /sesi/api (token tidak pernah terlihat JavaScript).
 * Sengaja memakai fetch sendiri, bukan lib/api: galat 401 di sini tidak boleh langsung melempar pengguna ke halaman
 * masuk, karena antrean harus tetap terlihat dan aman di perangkat sampai ia masuk kembali.
 */
import { ApiError } from '@/lib/api';
import { hariIniWib, geserHari } from '@/features/feeding/tanggal';
import { bacaAntrean } from './antrean';
import { bacaMeta, bacaSemua, tulis, tulisMeta, TOKO_DATA } from './db';
import type { FeedingLokal, ItemAntrean, KampusLokal, KesehatanLokal, KucingLokal, LokasiLokal, SalinanLokal } from './types';

const HARI_FEEDING = 14;
/** Catatan penghapusan di server hanya disimpan 60 hari; lewat sebagian dari itu, mulai dari awal saja. */
const MAKS_UMUR_KURSOR_MS = 50 * 24 * 3600 * 1000;
const SIMPAN_FEEDING_HARI = 60;
const MAKS_HALAMAN = 50;

interface Amplop<T> {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  data: T;
}

async function panggil<T>(path: string, opsi: { method?: 'GET' | 'POST'; query?: Record<string, string | number>; body?: unknown } = {}): Promise<T> {
  const q = opsi.query ? `?${new URLSearchParams(Object.entries(opsi.query).map(([k, v]) => [k, String(v)]))}` : '';
  let res: Response;
  try {
    res = await fetch(`/sesi/api/${path}${q}`, {
      method: opsi.method ?? 'GET',
      headers: { Accept: 'application/json', ...(opsi.body !== undefined ? { 'Content-Type': 'application/json' } : {}) },
      body: opsi.body !== undefined ? JSON.stringify(opsi.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'Tidak dapat terhubung ke server.');
  }
  const json = (await res.json().catch(() => null)) as Amplop<T> | null;
  if (!res.ok || !json?.success) {
    throw new ApiError(res.status, json?.message ?? `Permintaan gagal (${res.status}).`, json?.errors ?? {}, Number(res.headers.get('retry-after')) || undefined);
  }
  return json.data;
}

/* ───────────────────────────── KIRIM ───────────────────────────── */

interface HasilBatch {
  hasil: { index: number; status: 'dibuat' | 'sudah_ada' | 'ditolak'; errors?: Record<string, string[]> }[];
}

const pesanGalat = (errors?: Record<string, string[]>) => Object.values(errors ?? {}).flat()[0] ?? 'Ditolak oleh server.';

export interface HasilKirim {
  terkirim: number;
  ditolak: number;
}

async function kirimKelompok(items: ItemAntrean[], path: string, maks: number, hasil: HasilKirim) {
  for (let i = 0; i < items.length; i += maks) {
    const bagian = items.slice(i, i + maks);
    const data = await panggil<HasilBatch>(path, { method: 'POST', body: { entries: bagian.map((x) => ({ ...x.payload, client_uuid: x.client_uuid })) } });

    const peta = new Map(data.hasil.map((h) => [h.index, h]));
    await tulis(['antrean'], (t) => {
      const toko = t('antrean');
      bagian.forEach((item, n) => {
        const h = peta.get(n);
        if (!h) return; // tidak ada hasil untuk item ini: biarkan di antrean, dicoba lagi lain kali
        if (h.status === 'ditolak') toko.put({ ...item, status: 'ditolak', galat: pesanGalat(h.errors) });
        else toko.delete(item.client_uuid); // dibuat, atau sudah_ada (pengiriman ulang yang aman)
      });
    });
    for (const h of data.hasil) h.status === 'ditolak' ? hasil.ditolak++ : hasil.terkirim++;
  }
}

/** Kirim semua antrean berstatus `menunggu` milik akun ini. Galat jaringan/401 dilempar; antrean tetap utuh. */
export async function kirimAntrean(idUser: number): Promise<HasilKirim> {
  const hasil: HasilKirim = { terkirim: 0, ditolak: 0 };
  const menunggu = (await bacaAntrean()).filter((i) => i.id_user === idUser && i.status === 'menunggu').sort((a, b) => a.dibuat_pada - b.dibuat_pada);
  const feeding = menunggu.filter((i) => i.jenis === 'feeding');
  const kesehatan = menunggu.filter((i) => i.jenis === 'kesehatan');
  if (feeding.length) await kirimKelompok(feeding, 'admin/feeding/batch', 100, hasil);
  if (kesehatan.length) await kirimKelompok(kesehatan, 'admin/kesehatan/batch', 50, hasil);
  return hasil;
}

/* ───────────────────────────── TARIK ───────────────────────────── */

interface DataTarik {
  tanggal_server: string;
  penuh: boolean;
  lengkap: boolean;
  kursor: string;
  kampus: KampusLokal[];
  lokasi: LokasiLokal[];
  kucing: (KucingLokal & Record<string, unknown>)[];
  kesehatan: KesehatanLokal[];
  feeding: FeedingLokal[];
  terhapus: { kucing: number[]; lokasi: number[]; kesehatan: number[]; feeding: number[] };
}

/** Buang kolom besar (galeri, deskripsi) yang tidak dipakai layar lapangan. */
const ringkasKucing = (k: KucingLokal & Record<string, unknown>): KucingLokal => ({
  id_kucing: k.id_kucing,
  kode_kucing: k.kode_kucing,
  nama_kucing: k.nama_kucing,
  jenis_kelamin: k.jenis_kelamin,
  status_kucing: k.status_kucing,
  status_steril: k.status_steril,
  lokasi: k.lokasi,
});

/** Hapus salinan data (BUKAN antrean). Dipakai saat keluar dan saat akun di perangkat ini berganti. */
export async function bersihkanSalinan(): Promise<void> {
  await tulis([...TOKO_DATA, 'meta'], (t) => {
    for (const n of TOKO_DATA) t(n).clear();
    t('meta').clear();
  });
}

/**
 * Tarik perubahan sejak kursor terakhir (atau seluruh data bila belum pernah / terlalu lama). Tiap halaman ditulis
 * bersama kursornya dalam satu transaksi, jadi bila sinyal putus di tengah, tarikan berikutnya melanjutkan dari sana.
 */
export async function tarik(idUser: number): Promise<{ halaman: number }> {
  if ((await bacaMeta<number>('id_user')) !== idUser) {
    await bersihkanSalinan();
    await tulisMeta('id_user', idUser);
  }

  const terakhir = (await bacaMeta<number>('terakhir_sinkron')) ?? 0;
  let sejak = (await bacaMeta<string>('kursor')) ?? undefined;
  if (sejak && Date.now() - terakhir > MAKS_UMUR_KURSOR_MS) sejak = undefined;

  let halaman = 0;
  for (; halaman < MAKS_HALAMAN; ) {
    const d = await panggil<DataTarik>('admin/sync/pull', { query: { ...(sejak ? { sejak } : {}), hari_feeding: HARI_FEEDING } });
    halaman++;

    await tulis([...TOKO_DATA, 'meta'], (t) => {
      // Penarikan penuh: salinan lama diganti total (baris yang sudah hilang di server ikut hilang).
      if (d.penuh) for (const n of ['lokasi', 'kucing', 'kesehatan', 'feeding'] as const) t(n).clear();
      t('kampus').clear();
      d.kampus.forEach((x) => t('kampus').put(x));
      d.lokasi.forEach((x) => t('lokasi').put(x));
      d.kucing.forEach((x) => t('kucing').put(ringkasKucing(x)));
      d.kesehatan.forEach((x) => t('kesehatan').put(x));
      d.feeding.forEach((x) => t('feeding').put(x));
      d.terhapus.kucing.forEach((id) => t('kucing').delete(id));
      d.terhapus.lokasi.forEach((id) => t('lokasi').delete(id));
      d.terhapus.kesehatan.forEach((id) => t('kesehatan').delete(id));
      d.terhapus.feeding.forEach((id) => t('feeding').delete(id));
      t('meta').put({ kunci: 'kursor', nilai: d.kursor });
      t('meta').put({ kunci: 'terakhir_sinkron', nilai: Date.now() });
      t('meta').put({ kunci: 'tanggal_server', nilai: d.tanggal_server });
    });

    if (d.lengkap) break;
    sejak = d.kursor;
  }

  await pangkasFeeding();
  return { halaman };
}

/** Feeding lama tidak dipakai offline; buang agar penyimpanan tidak membengkak. */
async function pangkasFeeding() {
  const batas = geserHari(hariIniWib(), -SIMPAN_FEEDING_HARI);
  const lama = (await bacaSemua<FeedingLokal>('feeding')).filter((f) => f.tanggal < batas);
  if (lama.length) await tulis(['feeding'], (t) => lama.forEach((f) => t('feeding').delete(f.id_pemberian)));
}

/* ───────────────────────────── BACA ───────────────────────────── */

export async function muatSalinan(): Promise<SalinanLokal> {
  const [kampus, lokasi, kucing, kesehatan, feeding, antrean, terakhirSinkron, idUser] = await Promise.all([
    bacaSemua<KampusLokal>('kampus'),
    bacaSemua<LokasiLokal>('lokasi'),
    bacaSemua<KucingLokal>('kucing'),
    bacaSemua<KesehatanLokal>('kesehatan'),
    bacaSemua<FeedingLokal>('feeding'),
    bacaAntrean(),
    bacaMeta<number>('terakhir_sinkron'),
    bacaMeta<number>('id_user'),
  ]);
  return { kampus, lokasi, kucing, kesehatan, feeding, antrean, terakhirSinkron: terakhirSinkron ?? null, idUser: idUser ?? null };
}
