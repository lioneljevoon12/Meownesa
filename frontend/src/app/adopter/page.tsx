import type { Metadata } from 'next';
import { Cat, ServerCrash } from 'lucide-react';
import Link from 'next/link';
import { StatePanel } from '@/components/state-panel';
import { ApiError } from '@/lib/api';
import { wajibPeran } from '@/lib/sesi';
import { adopsiSaya } from '@/features/portal-adopter/api';
import { KartuAdopsi } from '@/features/portal-adopter/components/kartu-adopsi';
import { NAMA_STATUS_LAPORAN, ARTI_STATUS_LAPORAN, KELAS_STATUS_LAPORAN } from '@/features/portal-adopter/helpers';
import { STATUS_LAPORAN } from '@/features/laporan-adopter/types';

export const metadata: Metadata = { title: 'Kucing Saya' };

/** Portal adopter: kucing yang diadopsi akun ini, kabar yang pernah dikirim, dan status tinjauannya (MEOW-F-26, BR-13). */
export default async function BerandaAdopter() {
  const profil = await wajibPeran(['adopter']);

  let daftar;
  try {
    daftar = await adopsiSaya();
  } catch (e) {
    return (
      <div className="mx-auto max-w-xl">
        <StatePanel icon={ServerCrash} judul="Data kucing Anda belum bisa dimuat">
          {e instanceof ApiError && e.status !== 0 ? e.message : 'Server tidak merespons. Muat ulang halaman ini sebentar lagi.'}
        </StatePanel>
      </div>
    );
  }

  const menunggu = daftar.reduce((n, a) => n + a.laporan_menunggu, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Halo, {profil.nama.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-ink-light">
          {daftar.length > 0
            ? `${daftar.length} kucing tercatat atas akun Anda${menunggu > 0 ? `, ${menunggu} kabar menunggu ditinjau pengurus` : ''}.`
            : 'Kucing yang Anda adopsi akan tampil di sini.'}
        </p>
      </div>

      {daftar.length === 0 ? (
        <StatePanel
          icon={Cat}
          judul="Belum ada kucing atas akun ini"
          aksi={<Link href="/kucing" className="text-xs font-bold text-magenta hover:underline">Lihat kucing yang menunggu adopsi</Link>}
        >
          Kucing muncul di sini setelah serah terima adopsi diselesaikan pengurus.
        </StatePanel>
      ) : (
        <>
          <section aria-label="Arti status kabar" className="rounded-2xl border border-line bg-white p-4 text-xs text-ink-light">
            <p className="font-bold text-ink">Kabar yang Anda kirim ditinjau pengurus sebelum masuk riwayat resmi:</p>
            <ul className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:gap-5">
              {STATUS_LAPORAN.map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${KELAS_STATUS_LAPORAN[s]}`}>{NAMA_STATUS_LAPORAN[s]}</span>
                  <span>{ARTI_STATUS_LAPORAN[s]}</span>
                </li>
              ))}
            </ul>
          </section>
          {daftar.map((a) => (
            <KartuAdopsi key={a.id_serah_terima} adopsi={a} />
          ))}
        </>
      )}
    </div>
  );
}
