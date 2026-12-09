
import Link from "next/link";
import { notFound } from "next/navigation";

const KURS_DOLLAR = 16000;

function formatRupiah(harga) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga * KURS_DOLLAR);
}

export default async function DetailProduk({ params }) {
  const { id } = await params;

  const response = await fetch(
    `https://dummyjson.com/products/${id}`,
    { cache: "no-store" }
  );

  if (response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error("Gagal mengambil detail produk");
  }

  const produk = await response.json();

  return (
    <main className="min-h-screen bg-[#ecfdf5] px-5 py-10">
      <div className="max-w-5xl mx-auto">

        <Link
          href="/inspirasi"
          className="font-semibold text-emerald-900 underline"
        >
          ← Kembali ke Inspirasi Produk
        </Link>

        <article className="bg-white rounded-3xl border border-emerald-100 shadow-md overflow-hidden mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2">

            <div className="bg-white flex items-center justify-center p-8">
              <img
                src={produk.thumbnail}
                alt={produk.title}
                className="w-full h-80 object-contain"
              />
            </div>

            <div className="p-7 flex flex-col justify-center">
              <span className="text-sm font-bold uppercase text-emerald-700">
                {produk.category}
              </span>

              <h1 className="text-3xl font-bold text-emerald-950 mt-3">
                {produk.title}
              </h1>

              <p className="text-gray-600 mt-4 leading-relaxed">
                {produk.description}
              </p>

              <p className="text-2xl font-bold text-emerald-700 mt-6">
                {formatRupiah(produk.price)}
              </p>

              <div className="flex gap-5 mt-4 text-sm text-gray-600">
                <span>★ {produk.rating} Rating</span>
                <span>Stok: {produk.stock}</span>
              </div>

              <div className="mt-6">
                <h2 className="font-bold text-emerald-950">
                  Tag Produk
                </h2>

                <div className="flex flex-wrap gap-2 mt-2">
                  {(produk.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
