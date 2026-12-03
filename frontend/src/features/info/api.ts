import { get } from '@/lib/api';

export interface InfoPublik {
  donasi: {
    tersedia: boolean;
    bank: string | null;
    nomor_rekening: string | null;
    atas_nama: string | null;
    qris_url: string | null;
    catatan: string | null;
  };
  pelaporan: { form_url: string | null; catatan: string | null };
  kontak: {
    whatsapp: string | null;
    whatsapp_tautan: string | null;
    instagram: string | null;
    instagram_tautan: string | null;
  };
}

/** Dipakai layout dan beranda; jarang berubah, jadi disimpan 5 menit di cache server. */
export async function infoPublik() {
  return (await get<InfoPublik>('info-publik', undefined, { revalidate: 300 })).data;
}

export const INSTAGRAM_BAWAAN = 'https://instagram.com/jagasatwa.unesa';
