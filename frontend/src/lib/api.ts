/**
 * Klien API MeowNesa. Semua respons backend berbentuk { success, message?, data, meta? }.
 * - Browser memanggil `/api/...` pada domain frontend (diteruskan ke Laravel oleh next.config.ts).
 * - Galat 422 membawa `errors` per field; 401 memicu `onUnauthorized` (mis. arahkan ke halaman login).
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
  ) {
    super(message);
    this.name = 'ApiError';
  }

  /** Pesan galat pertama untuk satu field (untuk ditampilkan di bawah input). */
  field(nama: string): string | undefined {
    return this.errors[nama]?.[0];
  }
}

type TokenProvider = () => string | null;

let getToken: TokenProvider = () => null;
let onUnauthorized: () => void = () => {};

/** Dipasang sekali oleh sesi login (Tahap 2); halaman publik tidak memakainya. */
export function configureApi(opts: { getToken?: TokenProvider; onUnauthorized?: () => void }) {
  if (opts.getToken) getToken = opts.getToken;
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
  /** Tanpa token meskipun sedang login (mis. pelacakan publik). */
  anonim?: boolean;
  /** Hanya di server: simpan hasil di cache Next selama sekian detik (data yang jarang berubah). */
  revalidate?: number;
}

function bangunUrl(path: string, query?: RequestOptions['query']): string {
  const base = typeof window === 'undefined' ? (process.env.BACKEND_URL ?? 'http://127.0.0.1:8000') : '';
  const url = `${base}/api/${path.replace(/^\/+/, '')}`;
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
  const token = opts.anonim ? null : getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (opts.form) {
    body = opts.form;
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }

  let res: Response;
  try {
    res = await fetch(bangunUrl(path, opts.query), {
      method: opts.method ?? 'GET',
      headers,
      body,
      signal: opts.signal,
      ...(opts.revalidate !== undefined ? { next: { revalidate: opts.revalidate } } : {}),
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.');
  }

  const json = (await res.json().catch(() => null)) as (Partial<Envelope<T, M>> & { errors?: Record<string, string[]> }) | null;

  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    throw new ApiError(res.status, json?.message ?? `Permintaan gagal (${res.status}).`, json?.errors ?? {});
  }

  return json as Envelope<T, M>;
}

export const get = <T, M = unknown>(path: string, query?: RequestOptions['query'], o: Omit<RequestOptions, 'query' | 'method'> = {}) =>
  api<T, M>(path, { ...o, query });
export const post = <T, M = unknown>(path: string, body?: unknown, o: Omit<RequestOptions, 'body' | 'method'> = {}) =>
  api<T, M>(path, { ...o, method: 'POST', body });
