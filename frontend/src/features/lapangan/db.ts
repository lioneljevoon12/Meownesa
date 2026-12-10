/**
 * Penyimpanan lokal (IndexedDB) untuk mode lapangan. Tanpa dependensi: hanya pembungkus tipis agar sisanya memakai
 * promise. Salinan data (kampus..feeding) boleh dibuang kapan saja karena bisa diunduh ulang; ANTREAN tidak boleh,
 * karena berisi catatan yang belum sampai ke server.
 */

const NAMA_DB = 'meownesa-lapangan';
const VERSI = 1;

export const KUNCI_TOKO = {
  kampus: 'id_kampus',
  lokasi: 'id_lokasi',
  kucing: 'id_kucing',
  kesehatan: 'id_kesehatan',
  feeding: 'id_pemberian',
  antrean: 'client_uuid',
  meta: 'kunci',
} as const;

export type NamaToko = keyof typeof KUNCI_TOKO;
export const TOKO_DATA: NamaToko[] = ['kampus', 'lokasi', 'kucing', 'kesehatan', 'feeding'];

let janji: Promise<IDBDatabase> | null = null;

function buka(): Promise<IDBDatabase> {
  if (!janji) {
    janji = new Promise<IDBDatabase>((ok, gagal) => {
      if (typeof indexedDB === 'undefined') return gagal(new Error('IndexedDB tidak tersedia di peramban ini.'));
      const r = indexedDB.open(NAMA_DB, VERSI);
      r.onupgradeneeded = () => {
        for (const [nama, kunci] of Object.entries(KUNCI_TOKO)) {
          if (!r.result.objectStoreNames.contains(nama)) r.result.createObjectStore(nama, { keyPath: kunci });
        }
      };
      r.onsuccess = () => {
        r.result.onversionchange = () => {
          r.result.close();
          janji = null;
        };
        ok(r.result);
      };
      r.onerror = () => gagal(r.error);
      r.onblocked = () => gagal(new Error('Basis data lokal terkunci oleh tab lain.'));
    }).catch((e) => {
      janji = null;
      throw e;
    });
  }
  return janji!;
}

/** Jalankan penulisan dalam satu transaksi: semuanya tersimpan atau tidak sama sekali. */
export async function tulis(toko: NamaToko[], kerja: (t: (n: NamaToko) => IDBObjectStore) => void): Promise<void> {
  const db = await buka();
  await new Promise<void>((ok, gagal) => {
    const tx = db.transaction(toko, 'readwrite');
    tx.oncomplete = () => ok();
    tx.onerror = () => gagal(tx.error);
    tx.onabort = () => gagal(tx.error ?? new Error('Transaksi dibatalkan.'));
    kerja((n) => tx.objectStore(n));
  });
  kabari();
}

const sebagaiJanji = <T>(r: IDBRequest<T>) => new Promise<T>((ok, gagal) => {
  r.onsuccess = () => ok(r.result);
  r.onerror = () => gagal(r.error);
});

export async function bacaSemua<T>(toko: NamaToko): Promise<T[]> {
  const db = await buka();
  return sebagaiJanji<T[]>(db.transaction(toko).objectStore(toko).getAll());
}

export async function bacaMeta<T>(kunci: string): Promise<T | undefined> {
  const db = await buka();
  const baris = await sebagaiJanji<{ kunci: string; nilai: T } | undefined>(db.transaction('meta').objectStore('meta').get(kunci));
  return baris?.nilai;
}

export const tulisMeta = (kunci: string, nilai: unknown) => tulis(['meta'], (t) => void t('meta').put({ kunci, nilai }));

/* Pemberitahuan perubahan: tab ini lewat Set, tab lain lewat BroadcastChannel, supaya hitungan antrean selalu sama. */
const pendengar = new Set<() => void>();
const saluran = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('meownesa-lapangan') : null;
saluran?.addEventListener('message', () => pendengar.forEach((f) => f()));

function kabari() {
  pendengar.forEach((f) => f());
  saluran?.postMessage('berubah');
}

export function langgananPerubahan(fn: () => void): () => void {
  pendengar.add(fn);
  return () => void pendengar.delete(fn);
}
