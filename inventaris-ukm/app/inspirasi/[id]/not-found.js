import Link from 'next/link';

export default function ProdukTidakDitemukan() {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
      <h2 className="text-lg font-bold text-amber-900">Produk Tidak Ditemukan</h2>
      <p className="mt-1 text-sm text-amber-800">ID produk yang diminta tidak ada.</p>
      <Link href="/inspirasi" className="mt-4 inline-block text-sm font-semibold underline">
        Kembali ke daftar
      </Link>
    </div>
  );
}
