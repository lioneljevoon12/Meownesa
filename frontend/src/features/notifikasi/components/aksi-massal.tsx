'use client';

import { BellRing, Send } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, KotakSukses, Tombol } from '@/components/form-ui';
import { pesanSesi } from '@/features/sesi/api';
import { kirimSemuaEmail, picuPengingat } from '../aksi';

/** Dua aksi yang menyentuh banyak notifikasi sekaligus. Hasilnya dilaporkan apa adanya dari backend. */
export function AksiMassal() {
  const router = useRouter();
  const [sibuk, setSibuk] = useState<'email' | 'pengingat' | null>(null);
  const [hasil, setHasil] = useState<{ ok: boolean; teks: string } | null>(null);

  async function jalankan(jenis: 'email' | 'pengingat') {
    setSibuk(jenis);
    setHasil(null);
    try {
      const r = jenis === 'email' ? await kirimSemuaEmail() : await picuPengingat();
      setHasil({ ok: true, teks: r.message ?? 'Selesai.' });
      router.refresh();
    } catch (e) {
      setHasil({ ok: false, teks: pesanSesi(e) });
    } finally {
      setSibuk(null);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2.5">
        <Tombol type="button" ikon={Send} memuat={sibuk === 'email'} disabled={sibuk !== null} onClick={() => jalankan('email')}>
          Kirim Semua Email Tertunda
        </Tombol>
        <Tombol type="button" varian="garis" ikon={BellRing} memuat={sibuk === 'pengingat'} disabled={sibuk !== null} onClick={() => jalankan('pengingat')}>
          Picu Pengingat Pasca-Adopsi
        </Tombol>
      </div>
      {hasil && (hasil.ok ? <KotakSukses>{hasil.teks}</KotakSukses> : <KotakGalat>{hasil.teks}</KotakGalat>)}
    </div>
  );
}
