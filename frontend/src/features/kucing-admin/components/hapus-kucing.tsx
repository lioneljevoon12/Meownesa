'use client';

import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KotakGalat, Tombol } from '@/components/form-ui';
import { ApiError } from '@/lib/api';
import { hapusKucing } from '../aksi';

/** Hapus permanen hanya untuk data salah input; backend menolak (409) bila kucing sudah punya riwayat dan pesannya ditampilkan. */
export function HapusKucing({ idKucing, nama }: { idKucing: number; nama: string }) {
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState<string | null>(null);

  async function hapus() {
    setMemuat(true);
    setGalat(null);
    try {
      await hapusKucing(idKucing);
      router.push('/admin/kucing');
      router.refresh();
    } catch (e) {
      setGalat(e instanceof ApiError ? e.message : 'Data gagal dihapus. Coba lagi.');
      setMemuat(false);
    }
  }

  if (!buka) {
    return <Tombol type="button" varian="bahaya" ikon={Trash2} onClick={() => setBuka(true)}>Hapus Data Kucing</Tombol>;
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-ink-light">Hapus <strong>{nama}</strong> secara permanen beserta fotonya? Ini tidak dapat dibatalkan. Hanya data yang salah input dan belum punya riwayat apa pun yang dapat dihapus.</p>
      {galat && <KotakGalat>{galat}</KotakGalat>}
      <div className="flex gap-2">
        <Tombol type="button" varian="bahaya" memuat={memuat} onClick={hapus}>Ya, Hapus Permanen</Tombol>
        <Tombol type="button" varian="garis" onClick={() => { setBuka(false); setGalat(null); }}>Batal</Tombol>
      </div>
    </div>
  );
}
