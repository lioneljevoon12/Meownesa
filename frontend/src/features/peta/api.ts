import { get } from '@/lib/api';
import type { MetaPersebaran, Persebaran } from './types';

export async function persebaran() {
  const res = await get<Persebaran, MetaPersebaran>('peta/persebaran');
  return { ...res.data, meta: res.meta as MetaPersebaran };
}
