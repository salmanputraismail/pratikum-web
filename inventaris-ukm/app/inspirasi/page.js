
import Link from "next/link";

const KURS_DOLLAR = 16000;

function formatRupiah(harga) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(harga * KURS_DOLLAR);
}

async function getProducts() {
  const response = await fetch(
    "https://dummyjson.com/products?limit=12",
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error("Gagal mengambil data produk");
  }

  const data = await response.json();
  return data.products;
}

export default async function InspirasiPage() {
  const products = await getProducts();

  return (
    <main className="min-h-screen bg-[#ecfdf5] px-5 py-10">
      <div className="max-w-6xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#064e3b]">
              Inspirasi Produk
            </h1>
            <p className="text-gray-600 mt-2">
              Temukan inspirasi produk menarik.
            </p>
          </div>

          <Link
            href="/"
            className="font-semibold text-[#064e3b] underline"
          >
            Kembali ke Data Barang
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-2xl overflow-hidden border border-emerald-100 shadow-sm hover:shadow-lg transition"
            >
              <div className="h-56 bg-white flex items-center justify-center p-4">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="p-5">
                <div className="flex justify-between items-center mb-3 gap-2">
                  <span className="text-xs font-bold uppercase text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                    {product.category}
                  </span>

                  <span className="text-sm text-amber-600 font-semibold">
                    ★ {product.rating}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#064e3b]">
                  {product.title}
                </h2>

                <p className="text-xl font-bold text-emerald-700 mt-3">
                  {formatRupiah(product.price)}
                </p>

                <p className="text-sm text-gray-500 mt-1">
                  Stok: {product.stock}
                </p>

                <Link
                  href={`/inspirasi/${product.id}`}
                  className="block text-center bg-[#006747] text-white font-semibold rounded-xl py-3 mt-5 hover:bg-[#004d35] transition"
                >
                  Lihat Detail Produk
                </Link>
              </div>
            </article>
          ))}
        </div>

        <footer className="text-center text-sm text-gray-500 mt-10">
          Inventaris UKM - Inspirasi Produk
        </footer>
      </div>
    </main>
  );
}
