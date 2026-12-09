export default function LoadingInspirasi() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5">
      <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-2xl bg-emerald-700 shadow-lg">
        <span className="text-3xl font-black text-white">I</span>
      </div>

      <h2 className="mt-5 text-xl font-extrabold text-stone-800">Inventaris UKM</h2>

      <p className="mt-2 text-xs font-semibold tracking-[3px] text-emerald-700">MANAGEMENT SYSTEM</p>

      <div className="mt-8 grid w-full max-w-xl grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 animate-pulse rounded-2xl bg-emerald-100" />
        ))}
      </div>

      <p className="mt-5 animate-pulse text-sm text-stone-500">Sedang mengambil inspirasi produk...</p>
    </div>
  );
}
