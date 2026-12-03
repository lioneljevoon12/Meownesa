import { AlertTriangle, Cat, Map, Search, ShieldCheck, Stethoscope, Tag } from 'lucide-react';
import Link from 'next/link';

export function Bento() {
  return (
    <section className="border-b border-line bg-white py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-magenta">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Pilar Pengelolaan Satwa Kampus
            </span>
            <h2 className="mt-0.5 font-display text-3xl font-extrabold text-ink">Ekosistem Kucing Kampus UNESA Terpadu</h2>
          </div>
          <Link href="/kucing" className="flex items-center gap-1 text-xs font-bold text-magenta hover:underline">
            Jelajahi Database Populasi Lengkap →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-magenta/20 bg-gradient-to-br from-magenta-50 via-white to-sun/10 p-6 shadow-card sm:p-8 md:col-span-7">
            <div className="relative z-10">
              <span className="rounded-full bg-magenta px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">Identitas &amp; Proteksi</span>
              <h3 className="mt-3 font-display text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
                Bukan Sekadar Aksesoris. <br />
                <span className="text-magenta">Kalung Kucing UNESA Menyelamatkan Nyawa.</span>
              </h3>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-light sm:text-sm">
                Setiap kucing asli kampus diberikan kalung dengan material khusus reflektif yang menyala saat tersorot lampu kendaraan malam hari dan menandai status sterilisasi medis.
              </p>
            </div>
            <div className="relative z-10 flex flex-wrap items-center gap-3 pt-6">
              <a href="#kalung" className="rounded-xl bg-magenta px-5 py-2.5 text-xs font-bold text-white shadow transition hover:bg-magenta-dark">
                Baca Filosofi Kalung
              </a>
              <span className="flex items-center gap-1.5 text-xs font-bold text-coral">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden />
                Dilarang Melepas Kalung Kucing
              </span>
            </div>
            <div className="pointer-events-none absolute -bottom-6 -right-6 select-none text-magenta/10 transition group-hover:scale-110" aria-hidden>
              <Tag className="h-28 w-28" />
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6 shadow-card md:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">Kerjasama Medis</span>
                <span className="text-xs font-bold text-ink-muted">Est. 2021</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-bold text-ink">Klinik Nusantara Vet</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Seluruh sterilisasi, vaksinasi Tricat, dan penanganan kucing sakit di bawah pengawasan dokter hewan berpengalaman.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line/70 bg-cream/70 p-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Stethoscope className="h-4 w-4" aria-hidden />
              </div>
              <span className="text-xs font-semibold text-ink">Mencegah overpopulasi kampus secara etis dan manusiawi.</span>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-6 shadow-card md:col-span-4">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted">Wilayah Teritorial</span>
              <h3 className="mt-1 font-display text-lg font-bold text-ink">2 Kampus Utama</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Monitoring harian di Fakultas Vokasi, FT, FMIPA, FEB Ketintang, hingga Danau &amp; FBS Lidah Wetan.
              </p>
            </div>
            <Link
              href="/kucing?view=map"
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl border border-line bg-cream px-3 py-2 text-center text-xs font-bold text-magenta transition hover:bg-magenta-50"
            >
              <Map className="h-3.5 w-3.5 text-magenta" aria-hidden />
              <span>Buka Peta Sebaran Kampus →</span>
            </Link>
          </div>

          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-line bg-gradient-to-r from-cream via-white to-sun/20 p-6 shadow-card sm:flex-row sm:p-7 md:col-span-8">
            <div className="flex-1">
              <span className="rounded-full bg-sun px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-ink">Tanpa Akun di Awal</span>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">Alur Adopsi Terverifikasi &amp; Transparan</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Cukup isi form screening dan pantau perkembangan status verifikasi pengajuan Anda secara mandiri dengan Kode Tracking.
              </p>
            </div>
            <div className="flex w-full flex-shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
              <Link href="/adopsi/lacak" className="flex items-center justify-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-center text-xs font-bold text-ink transition hover:bg-cream">
                <Search className="h-3.5 w-3.5 text-magenta" aria-hidden />
                <span>Cek Status</span>
              </Link>
              <Link href="/kucing" className="flex items-center justify-center gap-1.5 rounded-xl bg-magenta px-5 py-2.5 text-center text-xs font-bold text-white shadow transition hover:bg-magenta-dark">
                <Cat className="h-3.5 w-3.5" aria-hidden />
                <span>Pilih Kucing</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
