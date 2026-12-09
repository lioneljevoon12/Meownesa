import { ArtikelBeranda, artikelUnggulan } from '@/features/beranda/artikel';
import { Bento } from '@/features/beranda/bento';
import { DonasiBeranda } from '@/features/beranda/donasi';
import { Hero } from '@/features/beranda/hero';
import { Kalung } from '@/features/beranda/kalung';
import { KatalogBeranda } from '@/features/beranda/katalog-beranda';
import { Tentang } from '@/features/beranda/tentang';
import { infoPublik } from '@/features/info/api';
import { daftarKampus, daftarKucing } from '@/features/kucing/api';
import { siapAdopsi } from '@/features/kucing/helpers';

// Data beranda disusun ulang paling cepat tiap 60 detik, bukan dibekukan saat build.
export const revalidate = 60;

/** Nomor pekan sejak 1 Januari 2026 (WIB); dipakai agar "Cat of The Week" berganti tiap pekan. */
function nomorPekan(sekarang = new Date()) {
  const wib = new Date(sekarang.getTime() + 7 * 3600_000);
  const awal = Date.UTC(2026, 0, 1);
  return Math.floor((Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate()) - awal) / (7 * 86_400_000));
}

export default async function Beranda() {
  // Tiap bagian gagal sendiri-sendiri: beranda tetap tampil walau satu data tidak terambil.
  const [katalog, siap, terbaru, kampus, info, artikel] = await Promise.all([
    daftarKucing({}, 6).catch(() => null),
    daftarKucing({ status: 'Tersedia' }, 1).catch(() => null),
    daftarKucing({ sort: 'terbaru' }, 50).catch(() => null),
    daftarKampus().catch(() => []),
    infoPublik().catch(() => null),
    artikelUnggulan(3).catch(() => []),
  ]);

  // Pilihan pekan ini: kucing berfoto yang siap diadopsi didahulukan, lalu kucing terdata mana pun.
  const berfoto = (terbaru?.kucing ?? []).filter((k) => k.foto_utama);
  const kandidat = berfoto.filter(siapAdopsi).length ? berfoto.filter(siapAdopsi) : berfoto;
  const kucingMinggu = kandidat.length ? kandidat[nomorPekan() % kandidat.length] : null;

  return (
    <>
      <Hero kucingMinggu={kucingMinggu} jumlahKampus={kampus.length} />
      <Bento />
      {katalog && (
        <KatalogBeranda
          awal={katalog.kucing}
          total={katalog.meta.total}
          totalSiap={siap?.meta.total ?? 0}
          kampus={kampus.map((k) => ({ id_kampus: k.id_kampus, nama_kampus: k.nama_kampus }))}
        />
      )}
      <Kalung instagramUrl={info?.kontak.instagram_tautan} />
      <ArtikelBeranda artikel={artikel} />
      <Tentang instagramUrl={info?.kontak.instagram_tautan} formUrl={info?.pelaporan.form_url} />
      <DonasiBeranda info={info} />
    </>
  );
}
