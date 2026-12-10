/**
 * Antrean tulis offline. Hanya catatan TAMBAH-SAJA (feeding dan riwayat kesehatan) yang boleh dibuat tanpa sinyal;
 * itulah kontrak backend (dev-backend-15). Tiap item membawa UUID yang juga menjadi client_uuid, sehingga item yang
 * terkirim dua kali (sinyal putus sebelum balasan tiba) tetap menjadi satu catatan di server.
 */
import { JENIS_BERULANG, type JenisTindakan } from '@/features/kesehatan/types';
import type { StatusPemberian } from '@/features/feeding/types';
import { bacaSemua, tulis } from './db';
import type { ItemAntrean, KesehatanLokal, KucingLokal, PayloadFeeding, PayloadKesehatan } from './types';

export const kunciFeeding = (p: { tanggal: string; id_lokasi: number; id_kucing: number | null }) => `${p.tanggal}|${p.id_lokasi}|${p.id_kucing ?? 0}`;

export function uuidBaru(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  // Konteks tak aman (http di jaringan lokal): rakit UUID v4 dari bilangan acak kriptografis.
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const bacaAntrean = () => bacaSemua<ItemAntrean>('antrean');

/**
 * Atur status feeding sejumlah titik (null = batalkan catatan yang BELUM terkirim). Item lama untuk titik yang sama
 * (termasuk yang pernah ditolak) diganti, jadi satu titik tidak pernah punya dua catatan di antrean.
 */
export async function aturFeeding(idUser: number, titik: Omit<PayloadFeeding, 'status_pemberian'>[], status: StatusPemberian | null): Promise<void> {
  const kunci = new Set(titik.map(kunciFeeding));
  const lama = (await bacaAntrean()).filter((i) => i.jenis === 'feeding' && i.id_user === idUser && kunci.has(kunciFeeding(i.payload)));
  const sekarang = Date.now();

  await tulis(['antrean'], (t) => {
    const toko = t('antrean');
    for (const i of lama) toko.delete(i.client_uuid);
    if (!status) return;
    titik.forEach((p, n) => {
      const item: ItemAntrean = { client_uuid: uuidBaru(), id_user: idUser, dibuat_pada: sekarang + n, status: 'menunggu', jenis: 'feeding', payload: { ...p, status_pemberian: status } };
      toko.put(item);
    });
  });
}

export async function catatKesehatan(idUser: number, payload: PayloadKesehatan): Promise<void> {
  const item: ItemAntrean = { client_uuid: uuidBaru(), id_user: idUser, dibuat_pada: Date.now(), status: 'menunggu', jenis: 'kesehatan', payload };
  await tulis(['antrean'], (t) => void t('antrean').put(item));
}

export const buangAntrean = (uuid: string) => tulis(['antrean'], (t) => void t('antrean').delete(uuid));

const tambahTahun = (tanggal: string, n: number) => `${Number(tanggal.slice(0, 4)) + n}${tanggal.slice(4)}`;

/**
 * Pemeriksaan yang sama dengan backend sejauh bisa dilakukan tanpa server, supaya kesalahan yang jelas ketahuan di
 * tempat (bukan baru ditolak berjam-jam kemudian). Yang butuh server (mis. kucing sudah dihapus) tetap bisa ditolak
 * saat sinkronisasi dan tampil di antrean dengan alasannya.
 */
export function periksaKesehatan(
  p: Partial<PayloadKesehatan>,
  hariIni: string,
  kucing: KucingLokal | undefined,
  riwayat: KesehatanLokal[],
  antrean: ItemAntrean[],
): Partial<Record<keyof PayloadKesehatan, string>> {
  const g: Partial<Record<keyof PayloadKesehatan, string>> = {};
  if (!kucing) g.id_kucing = 'Pilih kucing yang diberi tindakan.';
  if (!p.jenis_tindakan) g.jenis_tindakan = 'Pilih jenis tindakan.';
  if (!p.tanggal) g.tanggal = 'Tanggal tindakan wajib diisi.';
  else if (p.tanggal < '2015-01-01') g.tanggal = 'Tanggal tindakan terlalu lama.';
  else if (p.tanggal > hariIni) g.tanggal = 'Tanggal tindakan tidak boleh di masa depan.';

  const catatan = (p.catatan ?? '').trim();
  if (catatan.length > 2000) g.catatan = 'Catatan maksimal 2000 karakter.';
  if (p.jenis_tindakan === 'Lainnya' && !catatan) g.catatan = 'Catatan wajib diisi untuk jenis tindakan "Lainnya".';

  if (p.jatuh_tempo_berikutnya) {
    if (!p.jenis_tindakan || !JENIS_BERULANG.includes(p.jenis_tindakan)) g.jatuh_tempo_berikutnya = `Jatuh tempo berikutnya hanya untuk tindakan berulang: ${JENIS_BERULANG.join(', ')}.`;
    else if (p.tanggal && p.jatuh_tempo_berikutnya <= p.tanggal) g.jatuh_tempo_berikutnya = 'Jatuh tempo berikutnya harus setelah tanggal tindakan.';
    else if (p.jatuh_tempo_berikutnya > tambahTahun(hariIni, 3)) g.jatuh_tempo_berikutnya = 'Jatuh tempo berikutnya maksimal 3 tahun dari sekarang.';
  }

  if (p.jenis_tindakan === ('Sterilisasi' as JenisTindakan) && kucing) {
    const sudah = riwayat.some((r) => r.id_kucing === kucing.id_kucing && r.jenis_tindakan === 'Sterilisasi')
      || antrean.some((i) => i.jenis === 'kesehatan' && i.status === 'menunggu' && i.payload.id_kucing === kucing.id_kucing && i.payload.jenis_tindakan === 'Sterilisasi');
    if (sudah) g.jenis_tindakan = 'Kucing ini sudah punya catatan sterilisasi.';
  }
  return g;
}
