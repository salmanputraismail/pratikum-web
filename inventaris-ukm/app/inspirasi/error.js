'use client';

export default function ErrorInspirasi({ error, reset }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
      <h2 className="text-lg font-bold text-red-800">Gagal Memuat Produk</h2>
      <p className="mt-1 text-sm text-red-600">{error.message}</p>
      <button onClick={() => reset()} className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
        Coba Muat Ulang
      </button>
    </div>
  );
}
