import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Inventaris UKM, Tugas Modul 4 Praktikum Web',
  description: 'Data Fetching & Route Handlers API di Next.js 16',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-emerald-50 text-stone-900 min-h-screen">
        <nav className="bg-emerald-800 shadow-md">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-extrabold text-emerald-800">U</span>
              <span className="font-bold text-white">Inventaris UKM</span>
            </div>
            <div className="flex gap-6 text-sm font-semibold text-emerald-100">
              <Link href="/" className="hover:text-white">
                Data Barang
              </Link>
              <Link href="/inspirasi" className="hover:text-white">
                Inspirasi Produk
              </Link>
            </div>
          </div>
        </nav>
        <main className="mx-auto max-w-5xl px-6 py-7">{children}</main>
        <footer className="mx-auto max-w-5xl px-6 pb-8 text-center text-xs text-stone-500">Inventaris UKM, Praktikum Web Modul 4</footer>
      </body>
    </html>
  );
}
