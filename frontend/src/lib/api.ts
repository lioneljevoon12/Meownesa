/**
 * Klien API MeowNesa. Semua respons backend berbentuk { success, message?, data, meta? }.
 * - Browser memanggil `/api/...` pada domain frontend (diteruskan ke Laravel oleh next.config.ts) untuk data publik,
 *   dan `/sesi/api/...` (opsi `sesi: true`) untuk data yang butuh login: token ada di cookie httpOnly dan
 *   ditambahkan oleh route handler, jadi tidak pernah terlihat oleh JavaScript.
 * - Server (komponen server) memanggil backend langsung; untuk data yang butuh login berikan `token` dari cookie.
 * - Galat 422 membawa `errors` per field; 401 pada panggilan ber-sesi memicu `onUnauthorized` (arahkan ke login).
 */

export interface Envelope<T, M = unknown> {
  success: boolean;
  message?: string;
  data: T;
  meta?: M;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string[]> = {},
    /** Detik tunggu dari header Retry-After (galat 429), bila ada. */
    public retryAfter?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Pesan galat pertama untuk satu field (untuk ditampilkan di bawah input). */
  field(nama: string): string | undefined {
    return this.errors[nama]?.[0];
  }
}

let onUnauthorized: () => void = () => {};

/** Dipasang sekali oleh SesiProvider (area admin/adopter); halaman publik tidak memakainya. */
export function configureApi(opts: { onUnauthorized?: () => void }) {
  if (opts.onUnauthorized) onUnauthorized = opts.onUnauthorized;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  /** FormData untuk unggah berkas (jangan set Content-Type manual). */
  form?: FormData;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  /** Hanya di peramban: panggil lewat /sesi/api (token dari cookie httpOnly ditambahkan di server). */
  sesi?: boolean;
  /** Hanya di server: token dari cookie sesi untuk memanggil backend langsung. */
  token?: string;
  /** Tidak dipakai lagi (bawaannya memang tanpa token); dipertahankan agar pemanggil lama tetap valid. */
  anonim?: boolean;
  /** Hanya di server: simpan hasil di cache Next selama sekian detik (data yang jarang berubah). */
  revalidate?: number;
  /** Hanya di server: label cache agar bisa dibuang sesaat setelah admin mengubah datanya (revalidateTag). */
  tags?: string[];
}

function bangunUrl(path: string, query?: RequestOptions['query'], sesi?: boolean): string {
  const server = typeof window === 'undefined';
  const base = server ? (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000') : '';
  const awalan = !server && sesi ? '/sesi/api' : '/api';
  const url = `${base}${awalan}/${path.replace(/^\/+/, '')}`;
  if (!query) return url;

  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') q.set(k, String(v));
  }
  const s = q.toString();
  return s ? `${url}?${s}` : url;
}

export async function api<T, M = unknown>(path: string, opts: RequestOptions = {}): Promise<Envelope<T, M>> {
  const headers: Record<string, string> = { Accept: 'application/json', ...opts.headers };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  let body: BodyInit | undefined;
  if (opts.form) {
    body = opts.form;
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(bangunUrl(path, opts.query, opts.sesi), {
      method: opts.method ?? 'GET',
      headers,
      body,
      signal: opts.signal,
      ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate, ...(opts.tags ? { tags: opts.tags } : {}) } } : {}),
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }

  const json = (await res.json().catch(() => null)) as (Partial<Envelope<T, M>> & { errors?: Record<string, string[]> }) | null;

  if (!res.ok) {
    if (res.status === 401 && (opts.sesi || opts.token)) onUnauthorized();
    throw new ApiError(res.status, json?.message ?? `Permintaan gagal (${res.status}).`, json?.errors ?? {}, Number(res.headers.get('retry-after')) || undefined);
  }

  return json as Envelope<T, M>;
}

export const get = <T, M = unknown>(path: string, query?: RequestOptions['query'], o: Omit<RequestOptions, 'query' | 'method'> = {}) =>
  api<T, M>(path, { ...o, query });
export const post = <T, M = unknown>(path: string, body?: unknown, o: Omit<RequestOptions, 'body' | 'method'> = {}) =>
  api<T, M>(path, { ...o, method: 'POST', body });
export const put = <T, M = unknown>(path: string, body?: unknown, o: Omit<RequestOptions, 'body' | 'method'> = {}) =>
  api<T, M>(path, { ...o, method: 'PUT', body });
export const hapus = <T, M = unknown>(path: string, body?: unknown, o: Omit<RequestOptions, 'body' | 'method'> = {}) =>
  api<T, M>(path, { ...o, method: 'DELETE', body });
