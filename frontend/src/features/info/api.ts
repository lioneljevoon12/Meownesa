import { get } from '@/lib/api';

export interface InfoPublik {
  donasi: { tersedia: boolean };
  pelaporan: { form_url: string | null; catatan: string | null };
}

export async function infoPublik() {
  return (await get<InfoPublik>('info-publik')).data;
}
