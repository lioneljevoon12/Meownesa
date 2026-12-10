/**
 * Logika galeri foto di editor artikel. Daftar item di layar adalah keadaan yang diinginkan (urutan, keterangan,
 * foto baru, foto yang dibuang); `terapkanGaleri` menyamakan server dengannya lewat endpoint galeri, satu per satu.
 */
import { ApiError } from '@/lib/api';
import { periksaFoto } from '@/features/kucing-admin/helpers';
import { hapusFoto, tambahFoto, ubahKeteranganFoto, urutkanFoto } from './aksi';
import { MAKS_FOTO_GALERI, type FotoGaleri } from './types';

export type ItemGaleri =
  | { jenis: 'lama'; kunci: string; id: number; url: string; keterangan: string; asli: string }
  | { jenis: 'baru'; kunci: string; berkas: File; url: string; keterangan: string };

let cacah = 0;
const kunciBaru = () => `baru-${++cacah}`;

export const dariServer = (g: FotoGaleri[]): ItemGaleri[] =>
  g.map((f) => ({ jenis: 'lama', kunci: `lama-${f.id_artikel_foto}`, id: f.id_artikel_foto, url: f.url, keterangan: f.keterangan ?? '', asli: f.keterangan ?? '' }));

/** Pilihan berkas jadi item baru. Berkas yang tidak lolos pemeriksaan klien dikembalikan sebagai pesan, sisanya tetap masuk. */
export function tambahBerkas(item: ItemGaleri[], berkas: File[]): { item: ItemGaleri[]; galat: string | null } {
  const hasil = [...item];
  const galat: string[] = [];
  for (const f of berkas) {
    if (hasil.length >= MAKS_FOTO_GALERI) {
      galat.push(`Galeri maksimal ${MAKS_FOTO_GALERI} foto, ${f.name} tidak ditambahkan.`);
      continue;
    }
    const m = periksaFoto(f);
    if (m) {
      galat.push(m);
      continue;
    }
    hasil.push({ jenis: 'baru', kunci: kunciBaru(), berkas: f, url: URL.createObjectURL(f), keterangan: '' });
  }
  return { item: hasil, galat: galat.length ? galat.join(' ') : null };
}

export function lepasPratinjau(i: ItemGaleri) {
  if (i.jenis === 'baru') URL.revokeObjectURL(i.url);
}

/** Geser satu item ke atas (-1) atau ke bawah (+1). */
export function geser(item: ItemGaleri[], indeks: number, arah: -1 | 1): ItemGaleri[] {
  const tujuan = indeks + arah;
  if (tujuan < 0 || tujuan >= item.length) return item;
  const salinan = [...item];
  [salinan[indeks], salinan[tujuan]] = [salinan[tujuan], salinan[indeks]];
  return salinan;
}

export interface HasilGaleri {
  item: ItemGaleri[];
  dihapus: number[];
  /** Urutan foto menurut server setelah langkah terakhir yang berhasil. */
  server: FotoGaleri[];
  galat: string | null;
}

const pesanGalat = (e: unknown, kunci: string[]) => (e instanceof ApiError ? (kunci.map((k) => e.field(k)).find(Boolean) ?? e.message) : 'Koneksi bermasalah.');

/**
 * Urutan kerja: hapus yang dibuang, unggah foto baru, ubah keterangan yang berubah, lalu susun urutan.
 * Berhenti di langkah pertama yang gagal; yang sudah berhasil tidak diulang saat disimpan lagi.
 */
export async function terapkanGaleri(idArtikel: number, awalItem: ItemGaleri[], awalDihapus: number[], awalServer: FotoGaleri[]): Promise<HasilGaleri> {
  let item = [...awalItem];
  let dihapus = [...awalDihapus];
  let server = awalServer;
  const keadaan = (galat: string | null): HasilGaleri => ({ item, dihapus, server, galat });

  for (const id of awalDihapus) {
    try {
      server = (await hapusFoto(idArtikel, id)).galeri;
      dihapus = dihapus.filter((x) => x !== id);
    } catch (e) {
      return keadaan(`Foto yang dibuang gagal dihapus: ${pesanGalat(e, [])}`);
    }
  }

  for (let i = 0; i < item.length; i++) {
    const f = item[i];
    if (f.jenis !== 'baru') continue;
    try {
      const sebelum = new Set(server.map((x) => x.id_artikel_foto));
      const hasil = (await tambahFoto(idArtikel, f.berkas, f.keterangan)).galeri;
      const tambahan = hasil.find((x) => !sebelum.has(x.id_artikel_foto));
      server = hasil;
      if (!tambahan) throw new Error('Foto tidak ditemukan setelah diunggah.');
      lepasPratinjau(f);
      item = item.map((x, n) => (n === i ? { jenis: 'lama', kunci: `lama-${tambahan.id_artikel_foto}`, id: tambahan.id_artikel_foto, url: tambahan.url, keterangan: tambahan.keterangan ?? '', asli: tambahan.keterangan ?? '' } : x));
    } catch (e) {
      return keadaan(`${f.berkas.name}: ${pesanGalat(e, ['foto', 'keterangan'])}`);
    }
  }

  for (let i = 0; i < item.length; i++) {
    const f = item[i];
    if (f.jenis !== 'lama' || f.keterangan.trim() === f.asli.trim()) continue;
    try {
      server = (await ubahKeteranganFoto(idArtikel, f.id, f.keterangan)).galeri;
      item = item.map((x, n) => (n === i && x.jenis === 'lama' ? { ...x, keterangan: x.keterangan.trim(), asli: x.keterangan.trim() } : x));
    } catch (e) {
      return keadaan(`Keterangan foto ke-${i + 1} gagal disimpan: ${pesanGalat(e, ['keterangan'])}`);
    }
  }

  const diinginkan = item.flatMap((x) => (x.jenis === 'lama' ? [x.id] : []));
  const sekarang = server.map((x) => x.id_artikel_foto);
  if (diinginkan.length > 1 && diinginkan.join() !== sekarang.join()) {
    try {
      server = (await urutkanFoto(idArtikel, diinginkan)).galeri;
    } catch (e) {
      return keadaan(`Urutan galeri gagal disimpan: ${pesanGalat(e, ['urutan'])}`);
    }
  }
  return keadaan(null);
}
