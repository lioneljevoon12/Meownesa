import { Check, FileText, Home, Map, MapPin, ShieldCheck, Stethoscope, Syringe, Utensils } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { daftarKucing, detailKucing, riwayatKesehatan } from '@/features/kucing/api';
import { Galeri } from '@/features/kucing/components/galeri';
import { KartuKatalog } from '@/features/kucing/components/kartu-katalog';
import { labelSteril, labelUsia, siapAdopsi } from '@/features/kucing/helpers';

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  // Backend gagal menjawab (bukan 404): jangan menyebut "tidak ditemukan"; halaman sendiri menampilkan batas galat.
  const k = await detailKucing(id).catch(() => undefined);
  if (k === undefined) return {};
  if (!k) return { title: 'Kucing tidak ditemukan' };
  const judul = `${k.nama_kucing} — Profil Informasi Kucing`;
  const deskripsi = [k.status_label, k.jenis_kelamin, k.kelompok_usia, k.lokasi?.nama_lokasi].filter(Boolean).join(' · ');
  return {
    title: judul,
    description: deskripsi,
    // openGraph halaman menggantikan (bukan menggabung) openGraph layout akar, jadi judul dan deskripsi diulang di sini.
    openGraph: { type: 'website', title: judul, description: deskripsi, ...(k.foto_utama ? { images: [k.foto_utama] } : {}) },
  };
}

const tanggal = (iso: string) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(`${iso}T00:00:00+07:00`));

function ikonTindakan(jenis: string) {
  const j = jenis.toLowerCase();
  if (j.includes('steril') || j.includes('kebiri')) return { Ikon: ShieldCheck, warna: 'bg-magenta-50 text-magenta' };
  if (j.includes('vaksin') || j.includes('vitamin') || j.includes('cacing')) return { Ikon: Syringe, warna: 'bg-sun/30 text-ink' };
  return { Ikon: Stethoscope, warna: 'bg-emerald-100 text-emerald-800' };
}

export default async function DetailKucing({ params }: { params: Params }) {
  const { id } = await params;
  const k = await detailKucing(id);
  if (!k) notFound();

  const siap = siapAdopsi(k);
  const steril = labelSteril(k);
  const [riwayat, serupa] = await Promise.all([
    riwayatKesehatan(k.id_kucing).catch(() => []),
    daftarKucing(k.lokasi ? { id_kampus: String(k.lokasi.id_kampus) } : {}, 4)
      .then((h) => h.kucing.filter((x) => x.id_kucing !== k.id_kucing).slice(0, 3))
      .catch(() => []),
  ]);

  const tagline = `${k.warna_bulu ? `Kucing ${k.warna_bulu.toLowerCase()}` : 'Kucing'} binaan Jaga Satwa UNESA.`;
  const bio: { label: string; nilai: string | null; warna: string }[] = [
    { label: 'Perkiraan Usia', nilai: labelUsia(k), warna: 'text-ink' },
    { label: 'Status Steril', nilai: steril, warna: k.status_steril === 'Sudah' ? 'text-emerald-700' : 'text-ink' },
    { label: 'Warna Bulu', nilai: k.warna_bulu, warna: 'text-ink' },
    { label: 'Kode Kalung', nilai: k.kode_kucing, warna: 'text-magenta' },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Jejak halaman" className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium text-ink-muted">
        <Link href="/" className="hover:text-magenta">
          Beranda
        </Link>
        <span aria-hidden>/</span>
        <Link href="/kucing" className="hover:text-magenta">
          Informasi Kucing
        </Link>
        <span aria-hidden>/</span>
        <span className="font-bold text-magenta">{k.nama_kucing}</span>
      </nav>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-6">
          <Galeri nama={k.nama_kucing} kode={k.kode_kucing} siap={siap} statusLabel={k.status_label} foto={k.galeri} cadangan={k.foto_utama} />

          {k.lokasi && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-card">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-magenta-50 text-magenta">
                  <MapPin className="h-5 w-5" aria-hidden />
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase text-ink-muted">Wilayah Teritorial di Kampus</span>
                  <span className="block font-display text-sm font-extrabold text-ink">{k.lokasi.nama_lokasi}</span>
                  <span className="block text-xs text-ink-muted">{k.lokasi.nama_kampus}</span>
                </div>
              </div>
              <Link
                href="/kucing?view=map"
                className="flex flex-shrink-0 items-center gap-1 rounded-xl border border-line bg-cream px-3.5 py-2 text-xs font-bold text-magenta transition hover:bg-magenta-50"
              >
                <Map className="h-3.5 w-3.5" aria-hidden />
                <span>Lihat di Peta</span>
              </Link>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-6">
          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-magenta">Kucing Resmi UNESA</span>
                <h1 className="mt-0.5 font-display text-3xl font-extrabold text-ink sm:text-4xl">{k.nama_kucing}</h1>
                <p className="mt-1 text-xs text-ink-muted sm:text-sm">{tagline}</p>
              </div>
              {k.jenis_kelamin && (
                <span className="flex items-center gap-1 rounded-xl border border-magenta/20 bg-magenta-50 px-3 py-1.5 text-sm font-extrabold text-magenta">{k.jenis_kelamin}</span>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-2.5 text-center sm:grid-cols-4">
              {bio
                .filter((b) => b.nilai)
                .map((b) => (
                  <div key={b.label} className="rounded-2xl border border-line/70 bg-cream/70 p-3">
                    <dt className="block text-[10px] font-bold uppercase text-ink-muted">{b.label}</dt>
                    <dd className={`mt-0.5 block font-display text-base font-extrabold ${b.warna}`}>{b.nilai}</dd>
                  </div>
                ))}
            </dl>

            {k.deskripsi && (
              <div>
                <h2 className="mb-2 font-display text-base font-bold text-ink">Karakteristik &amp; Kebiasaan</h2>
                <p className="rounded-2xl border border-line/60 bg-cream/50 p-4 text-xs leading-relaxed text-ink-light sm:text-sm">{k.deskripsi}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-lg font-bold text-ink">Catatan Kesehatan &amp; Sterilisasi Medis</h2>
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">Verified Jaga Satwa</span>
            </div>

            <ul className="space-y-3 text-xs">
              {riwayat.length === 0 && (
                <li className="rounded-2xl border border-line/70 bg-cream/60 p-3 text-ink-muted">
                  Belum ada catatan tindakan medis yang dipublikasikan untuk {k.nama_kucing}.
                  {steril && ` Status sterilisasi saat ini: ${steril.toLowerCase()}.`}
                </li>
              )}
              {riwayat.map((r, i) => {
                const { Ikon, warna } = ikonTindakan(r.jenis_tindakan);
                return (
                  <li key={`${r.tanggal}-${i}`} className="flex items-start gap-3 rounded-2xl border border-line/70 bg-cream/60 p-3">
                    <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl ${warna}`}>
                      <Ikon className="h-4 w-4" aria-hidden />
                    </div>
                    <div>
                      <span className="block font-bold text-ink">{r.jenis_tindakan}</span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">{tanggal(r.tanggal)}</span>
                      {r.catatan && <span className="mt-0.5 block text-[11px] text-ink-muted">{r.catatan}</span>}
                    </div>
                  </li>
                );
              })}
              <li className="flex items-start gap-3 rounded-2xl border border-line/70 bg-cream/60 p-3">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <Utensils className="h-4 w-4" aria-hidden />
                </div>
                <div>
                  <span className="block font-bold text-ink">Pola Pakan &amp; Feeding Harian</span>
                  <span className="mt-0.5 block text-[11px] text-ink-muted">Pakan kering (Dry food) berkualitas &amp; wet food berkala saat sesi feeding pagi &amp; sore.</span>
                </div>
              </li>
            </ul>
          </div>

          {siap && (
            <div className="flex flex-col gap-4 rounded-3xl border-2 border-magenta/20 bg-gradient-to-br from-magenta-50 via-white to-sun/10 p-6 shadow-card sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-magenta text-white shadow-md">
                  <Home className="h-6 w-6" aria-hidden />
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-magenta">Program Adopsi Terverifikasi</span>
                  <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Tertarik Mengadopsi {k.nama_kucing}?</h2>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-ink-light sm:text-sm">
                Pengajuan adopsi dilakukan secara bertanggung jawab untuk memastikan calon adopter memiliki komitmen perawatan, tempat tinggal yang aman, dan bersedia memberikan kabar berkala ke
                kontak resmi Jaga Satwa UNESA.
              </p>

              <ul className="grid gap-2 text-[11px] font-semibold text-ink-light sm:grid-cols-2">
                {['Tanpa pungutan biaya adopsi', 'Sudah include steril & vaksin', 'Lacak status via Kode Tracking', 'Serah terima resmi & perjanjian'].map((t) => (
                  <li key={t} className="flex items-center gap-1.5 rounded-xl border border-line/80 bg-white p-2">
                    <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" aria-hidden />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <Link
                  href={`/adopsi?kucing=${k.id_kucing}`}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-magenta py-4 text-center font-display text-base font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-magenta-dark hover:shadow-xl"
                >
                  <FileText className="h-5 w-5" aria-hidden />
                  <span>Isi Formulir Pengajuan Adopsi Sekarang</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {serupa.length > 0 && (
        <section className="mt-16 border-t border-line pt-10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-magenta">Jelajahi Anabul Lainnya</span>
              <h2 className="font-display text-2xl font-extrabold text-ink">Kucing Binaan Kampus Terkait</h2>
            </div>
            <Link href="/kucing" className="flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
              Lihat Semua Kucing →
            </Link>
          </div>
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {serupa.map((s) => (
              <li key={s.id_kucing} className="flex">
                <div className="flex w-full flex-col [&>article]:flex-1">
                  <KartuKatalog kucing={s} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
