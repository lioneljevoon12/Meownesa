/**
 * Panggilan data admin dari komponen server: token dibaca dari cookie sesi dan dipasang di sini, tidak pernah dikirim
 * ke peramban. Sesi yang ditolak backend (401) mengarahkan ke /sesi/berakhir agar cookie basinya dibuang.
 */
import { redirect } from 'next/navigation';
import { ApiError, get } from './api';
import { bacaSesi } from './sesi';

type Query = Record<string, string | number | boolean | null | undefined>;

export async function dataAdmin<T, M = unknown>(path: string, query?: Query) {
  const sesi = await bacaSesi();
  if (!sesi) redirect('/sesi/berakhir');

  try {
    return await get<T, M>(path, query, { token: sesi.token });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) redirect('/sesi/berakhir');
    throw e;
  }
}
