export default function Memuat() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14" aria-busy="true" aria-label="Memuat daftar kucing">
      <div className="h-9 w-56 rounded-lg bg-cream-dark" />
      <div className="mt-3 h-5 w-40 rounded-md bg-cream-dark" />
      <div className="mt-8 h-[188px] rounded-2xl border border-line bg-white" />
      <ul className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <li key={i} className="overflow-hidden rounded-2xl border border-line bg-white">
            <div className="aspect-[4/3] bg-cream-dark" />
            <div className="space-y-2 p-4">
              <div className="h-5 w-2/3 rounded-md bg-cream-dark" />
              <div className="h-4 w-1/2 rounded-md bg-cream-dark" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
