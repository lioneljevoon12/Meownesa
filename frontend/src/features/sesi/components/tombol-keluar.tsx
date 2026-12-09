'use client';

import { LogOut } from 'lucide-react';
import { Tombol } from '@/components/form-ui';
import { useSesi } from '../sesi-provider';

export function TombolKeluar() {
  const { keluar } = useSesi();
  return (
    <Tombol type="button" varian="bahaya" ikon={LogOut} onClick={keluar} className="px-4 py-2.5">
      Keluar
    </Tombol>
  );
}
