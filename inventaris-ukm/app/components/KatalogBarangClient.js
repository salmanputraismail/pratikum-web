
'use client';

import { useEffect, useState } from 'react';

const KATEGORI_LIST = ['Semua', 'Merchandise', 'Peralatan', 'Konsumsi'];

const FOTO_PENGGANTI =
  'https://placehold.co/600x400/e0f2e9/065f43?text=Foto+Barang';

const formatRupiah = (harga) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(harga) || 0);

export default function KatalogBarangClient() {
  const [daftarBarang, setDaftarBarang] = useState([]);
  const [cari, setCari] = useState('');
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState('Merchandise');
  const [jumlah, setJumlah] = useState('');
  const [harga, setHarga] = useState('');
  const [gambar, setGambar] = useState('');

  const [loading, setLoading] = useState(true);
  const [pesanError, setPesanError] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');
  const [formTerbuka, setFormTerbuka] = useState(true);

  const [idEdit, setIdEdit] = useState(null);
  const [editJumlah, setEditJumlah] = useState('');
  const [editHarga, setEditHarga] = useState('');
  const [editGambar, setEditGambar] = useState('');

  async function muatBarang(kata = cari, kat = filterKategori) {
    setLoading(true);
    setPesanError('');

    try {
      const params = new URLSearchParams();

      if (kata.trim()) params.set('cari', kata.trim());
      if (kat !== 'Semua') params.set('kategori', kat);

      const res = await fetch(`/api/barang?${params.toString()}`);

      if (!res.ok) throw new Error('Gagal memuat daftar barang.');

      const json = await res.json();
      setDaftarBarang(json.data || []);
    } catch (err) {
      setPesanError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function ambilAwal() {
      try {
        const res = await fetch('/api/barang');

        if (!res.ok) throw new Error('Gagal memuat daftar barang.');

        const json = await res.json();
        setDaftarBarang(json.data || []);
      } catch (err) {
        setPesanError(err.message);
      } finally {
        setLoading(false);
      }
    }

    ambilAwal();
  }, []);

  async function handleTambah(e) {
    e.preventDefault();
    setPesanError('');
    setPesanSukses('');

    try {
      const res = await fetch('/api/barang', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama,
          kategori,
          jumlah: jumlah === '' ? 0 : Number(jumlah),
          harga: Number(harga),
          gambar: gambar.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setPesanError(json.pesan || 'Gagal menambahkan barang.');
        return;
      }

      setNama('');
      setKategori('Merchandise');
      setJumlah('');
      setHarga('');
      setGambar('');
      setPesanSukses('Barang berhasil ditambahkan.');

      await muatBarang(cari, filterKategori);
    } catch {
      setPesanError('Tidak dapat menghubungi server.');
    }
  }

  async function handleToggleStatus(barang) {
    try {
      const res = await fetch(`/api/barang/${barang.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tersedia: !barang.tersedia }),
      });

      const json = await res.json();

      if (!res.ok) {
        setPesanError(json.pesan || 'Gagal mengubah status.');
        return;
      }

      setPesanSukses('Status barang berhasil diperbarui.');
      await muatBarang(cari, filterKategori);
    } catch {
      setPesanError('Tidak dapat menghubungi server.');
    }
  }

  async function handleHapus(id) {
    if (!window.confirm('Yakin ingin menghapus barang ini?')) return;

    try {
      const res = await fetch(`/api/barang/${id}`, {
        method: 'DELETE',
      });

      const json = await res.json();

      if (!res.ok) {
        setPesanError(json.pesan || 'Gagal menghapus barang.');
        return;
      }

      setPesanSukses('Barang berhasil dihapus.');
      await muatBarang(cari, filterKategori);
    } catch {
      setPesanError('Tidak dapat menghubungi server.');
    }
  }

  function mulaiEdit(barang) {
    setPesanError('');
    setIdEdit(barang.id);
    setEditJumlah(String(barang.jumlah));
    setEditHarga(String(barang.harga));
    setEditGambar(barang.gambar || '');
  }

  async function simpanEdit(id) {
    setPesanError('');
    setPesanSukses('');

    try {
      const res = await fetch(`/api/barang/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jumlah: Number(editJumlah),
          harga: Number(editHarga),
          gambar: editGambar.trim(),
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setPesanError(json.pesan || 'Gagal menyimpan perubahan.');
        return;
      }

      setIdEdit(null);
      setPesanSukses('Perubahan barang berhasil disimpan.');
      await muatBarang(cari, filterKategori);
    } catch {
      setPesanError('Tidak dapat menghubungi server.');
    }
  }

  function tutupMenu() {
    setMenuTerbuka(false);
  }

  // PERHITUNGAN STATISTIK
  const totalTersedia = daftarBarang.filter((b) => b.tersedia).length;
  const totalHabis = daftarBarang.filter((b) => !b.tersedia).length;

  const totalStok = daftarBarang.reduce(
    (total, b) => total + Number(b.jumlah || 0),
    0
  );

  const totalNilai = daftarBarang.reduce(
    (total, b) =>
      total + Number(b.harga || 0) * Number(b.jumlah || 0),
    0
  );

  // BARANG DENGAN STOK MENIPIS: 1 SAMPAI 5 UNIT
  const barangStokMenipis = daftarBarang.filter(
    (barang) =>
      Number(barang.jumlah) > 0 &&
      Number(barang.jumlah) <= 5
  );

  // JUMLAH BARANG BERDASARKAN KATEGORI
  const jumlahPerKategori = KATEGORI_LIST
    .filter((kat) => kat !== 'Semua')
    .map((kat) => ({
      nama: kat,
      jumlah: daftarBarang.filter(
        (barang) => barang.kategori === kat
      ).length,
    }));

  const totalKategori = jumlahPerKategori.reduce(
    (total, kategori) => total + kategori.jumlah,
    0
  );

  const inputStyle =
    'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10';

  const statistik = [
    {
      label: 'Total Jenis Barang',
      value: daftarBarang.length,
      note: 'Jenis barang terdaftar',
      icon: '▦',
      color: 'bg-blue-50 text-blue-600',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Barang Tersedia',
      value: totalTersedia,
      note: 'Status stok tersedia',
      icon: '✓',
      color: 'bg-emerald-50 text-emerald-600',
      valueColor: 'text-emerald-700',
    },
    {
      label: 'Barang Habis',
      value: totalHabis,
      note: 'Perlu pengadaan barang',
      icon: '!',
      color: 'bg-amber-50 text-amber-600',
      valueColor: 'text-amber-600',
    },
    {
      label: 'Nilai Persediaan',
      value: formatRupiah(totalNilai),
      note: `${totalStok} unit total stok`,
      icon: 'Rp',
      color: 'bg-violet-50 text-violet-600',
      valueColor: 'text-slate-900',
    },
  ];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f5f7f6] text-slate-800">
      {/* OVERLAY MENU MOBILE */}
      {menuTerbuka && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={tutupMenu}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col bg-[#123d32] text-white shadow-2xl transition-transform duration-300 lg:w-[245px] lg:translate-x-0 lg:shadow-none ${
          menuTerbuka ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-xl font-black text-[#123d32]">
              I
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-wide">
                INVENTARIS
              </h1>
              <p className="text-[10px] tracking-[3px] text-emerald-200">
                UKM MANAGEMENT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={tutupMenu}
            aria-label="Tutup menu"
            className="rounded-lg px-3 py-2 text-xl text-white hover:bg-white/10 lg:hidden"
          >
            ✕
          </button>
        </div>

        <div className="px-4 pt-8">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-emerald-300/60">
            MENU UTAMA
          </p>

          <nav className="space-y-2">
            <a
              href="/"
              onClick={tutupMenu}
              className="flex items-center gap-3 rounded-xl bg-emerald-500 px-4 py-3.5 text-sm font-semibold text-white"
            >
              <span>▦</span> Dashboard
            </a>

            <a
              href="/#daftar-inventaris"
              onClick={tutupMenu}
              className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-emerald-100/80 transition hover:bg-white/10 hover:text-white"
            >
              <span>▤</span> Data Barang
            </a>

            <a
              href="/inspirasi"
              onClick={tutupMenu}
              className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm text-emerald-100/80 transition hover:bg-white/10 hover:text-white"
            >
              <span>✧</span> Inspirasi Produk
            </a>
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-bold text-emerald-200">
              INVENTARIS UKM
            </p>
            <p className="mt-2 text-[11px] leading-5 text-emerald-100/60">
              Sistem pengelolaan dan pemantauan persediaan barang.
            </p>
          </div>

          <p className="mt-5 text-center text-[10px] text-emerald-100/40">
            © 2026 Inventaris UKM
          </p>
        </div>
      </aside>

      {/* AREA UTAMA */}
      <div className="min-h-screen min-w-0 lg:ml-[245px]">
        {/* HEADER */}
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuTerbuka(true)}
              aria-label="Buka menu"
              aria-expanded={menuTerbuka}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-2xl text-emerald-800 transition hover:bg-emerald-50 lg:hidden"
            >
              ☰
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-600">
                UKM Management System
              </p>
              <h2 className="mt-1 text-sm font-bold text-slate-800 sm:text-base">
                Dashboard Inventaris
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-slate-800">
                Administrator
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Pengelola UKM
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-extrabold text-emerald-800">
              A
            </div>
          </div>
        </header>

        {/* KONTEN DASHBOARD */}
        <div className="mx-auto w-full max-w-none space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 xl:px-12 2xl:px-14">

          {/* JUDUL HALAMAN */}
          <section className="flex w-full flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm lg:flex-row lg:items-center lg:p-9">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[2px] text-emerald-700">
                Overview
              </p>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Selamat Datang.
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Pantau dan kelola seluruh inventaris UKM dalam satu tempat.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFormTerbuka(true);
                document.getElementById('form-barang')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start',
                });
              }}
              className="w-full shrink-0 rounded-xl bg-[#087a57] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#075c43] sm:w-auto"
            >
              + Tambah Barang Baru
            </button>
          </section>

          {/* KARTU STATISTIK */}
          <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-5">
            {statistik.map((item) => (
              <div
                key={item.label}
                className="flex min-h-[190px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-500">
                    {item.label}
                  </p>

                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${item.color}`}
                  >
                    {item.icon}
                  </span>
                </div>

                <div className="min-w-0">
                  <h3
                    className={`mt-6 whitespace-nowrap text-[clamp(1.15rem,2vw,1.8rem)] font-extrabold tracking-tight tabular-nums ${item.valueColor}`}
                  >
                    {item.value}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </section>

          {/* PANEL INFORMASI INVENTARIS */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

            {/* PANEL STOK MENIPIS */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-amber-600">
                    Stock Alert
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                    Stok Menipis
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Barang yang perlu segera diperiksa.
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl font-bold text-amber-600">
                  !
                </div>
              </div>

              <div className="space-y-3 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Barang dengan stok 1–5 unit
                  </span>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    {barangStokMenipis.length} Barang
                  </span>
                </div>

                {barangStokMenipis.length > 0 ? (
                  barangStokMenipis.map((barang) => (
                    <div
                      key={barang.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-amber-200 hover:bg-amber-50/40"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <img
                          src={barang.gambar || FOTO_PENGGANTI}
                          alt={barang.nama}
                          onError={(e) => {
                            e.currentTarget.src = FOTO_PENGGANTI;
                          }}
                          className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                        />

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {barang.nama}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {barang.kategori}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-lg bg-amber-100 px-3 py-2 text-xs font-extrabold text-amber-700">
                        {barang.jumlah} unit
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="rounded-xl bg-emerald-50 px-4 py-8 text-center">
                    <p className="text-sm font-bold text-emerald-700">
                      Semua stok dalam kondisi aman
                    </p>
                    <p className="mt-1 text-xs text-emerald-600">
                      Belum ada barang dengan stok 1–5 unit.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* PANEL KATEGORI INVENTARIS */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-600">
                    Inventory Category
                  </p>
                  <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                    Kategori Inventaris
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Ringkasan barang berdasarkan kategori.
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl font-bold text-emerald-700">
                  ▦
                </div>
              </div>

              <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500">
                    Total jenis barang
                  </p>
                  <p className="text-xl font-extrabold text-slate-900">
                    {totalKategori}
                  </p>
                </div>

                {jumlahPerKategori.map((kategori) => {
                  const persentase =
                    totalKategori > 0
                      ? (kategori.jumlah / totalKategori) * 100
                      : 0;

                  return (
                    <div key={kategori.nama}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-700">
                          {kategori.nama}
                        </span>

                        <span className="text-sm font-bold text-emerald-700">
                          {kategori.jumlah} barang
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                          style={{ width: `${persentase}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="rounded-xl bg-emerald-50 p-4">
                  <p className="text-xs leading-5 text-emerald-800">
                    Ringkasan kategori mengikuti data barang yang sedang
                    ditampilkan.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* PESAN */}
          {pesanError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
              {pesanError}
            </div>
          )}

          {pesanSukses && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-700">
              ✓ {pesanSukses}
            </div>
          )}

          {/* FORM TAMBAH BARANG */}
          <section
            id="form-barang"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => setFormTerbuka(!formTerbuka)}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-600">
                  Product Management
                </p>

                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  Tambah Barang Baru
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Masukkan informasi barang ke dalam inventaris.
                </p>
              </div>

              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-lg text-slate-600">
                {formTerbuka ? '−' : '+'}
              </span>
            </button>

            {formTerbuka && (
              <form
                onSubmit={handleTambah}
                className="space-y-5 border-t border-slate-100 px-5 py-6 sm:px-7"
              >
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Nama Barang
                    </label>

                    <input
                      type="text"
                      placeholder="Contoh: Kaos Himpunan"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      required
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Kategori
                    </label>

                    <select
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value)}
                      className={inputStyle}
                    >
                      <option value="Merchandise">Merchandise</option>
                      <option value="Peralatan">Peralatan</option>
                      <option value="Konsumsi">Konsumsi</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Jumlah Stok
                    </label>

                    <input
                      type="number"
                      min="0"
                      placeholder="Masukkan jumlah stok"
                      value={jumlah}
                      onChange={(e) => setJumlah(e.target.value)}
                      className={inputStyle}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      Harga Barang (Rp)
                    </label>

                    <input
                      type="number"
                      min="1"
                      placeholder="Contoh: 75000"
                      value={harga}
                      onChange={(e) => setHarga(e.target.value)}
                      required
                      className={inputStyle}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-xs font-bold text-slate-600">
                      URL Foto Produk
                    </label>

                    <input
                      type="url"
                      placeholder="https://alamat-gambar.com/foto.jpg"
                      value={gambar}
                      onChange={(e) => setGambar(e.target.value)}
                      className={inputStyle}
                    />
                  </div>
                </div>

                {gambar && (
                  <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
                    <img
                      src={gambar}
                      alt="Pratinjau"
                      onError={(e) => {
                        e.currentTarget.src = FOTO_PENGGANTI;
                      }}
                      className="h-24 w-24 rounded-xl border border-slate-200 bg-white object-cover"
                    />

                    <div>
                      <p className="text-sm font-bold text-slate-700">
                        Pratinjau Foto
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Pastikan alamat gambar dapat dibuka.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#087a57] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#075c43] sm:w-auto"
                  >
                    Simpan Barang
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* DAFTAR INVENTARIS */}
          <section
            id="daftar-inventaris"
            className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-6 sm:flex-row sm:items-center sm:px-7">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-emerald-600">
                  Inventory Database
                </p>

                <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                  Daftar Inventaris
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Kelola seluruh data persediaan barang UKM.
                </p>
              </div>

              <div className="w-fit rounded-xl bg-emerald-50 px-4 py-2.5">
                <p className="text-xs font-bold text-emerald-800">
                  {daftarBarang.length} Barang Terdaftar
                </p>
              </div>
            </div>

            {/* PENCARIAN DAN FILTER */}
            <div className="flex flex-col gap-4 border-b border-slate-100 bg-[#fbfcfb] px-5 py-5 sm:px-7 xl:flex-row xl:items-center">
              <div className="flex min-w-0 flex-1 gap-2">
                <input
                  type="text"
                  placeholder="Cari nama barang..."
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      muatBarang(cari, filterKategori);
                    }
                  }}
                  className={inputStyle}
                />

                <button
                  type="button"
                  onClick={() => muatBarang(cari, filterKategori)}
                  className="shrink-0 rounded-xl bg-[#123d32] px-5 text-xs font-bold text-white transition hover:bg-emerald-800"
                >
                  Cari
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {KATEGORI_LIST.map((kat) => (
                  <button
                    type="button"
                    key={kat}
                    onClick={() => {
                      setFilterKategori(kat);
                      muatBarang(cari, kat);
                    }}
                    className={`rounded-lg px-4 py-2.5 text-xs font-bold transition ${
                      filterKategori === kat
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700'
                    }`}
                  >
                    {kat}
                  </button>
                ))}
              </div>
            </div>

            {/* TABEL BARANG */}
            {loading ? (
              <div className="p-16 text-center text-sm text-slate-400">
                Memuat data inventaris...
              </div>
            ) : daftarBarang.length === 0 ? (
              <div className="p-16 text-center">
                <p className="font-bold text-slate-700">
                  Data tidak ditemukan
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Coba ubah kata kunci pencarian atau filter.
                </p>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[950px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#f8faf9] text-[10px] font-bold uppercase tracking-[1px] text-slate-400">
                      <th className="px-6 py-4">Produk</th>
                      <th className="px-5 py-4">Kategori</th>
                      <th className="px-5 py-4">Harga</th>
                      <th className="px-5 py-4">Stok</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {daftarBarang.map((barang) => (
                      <tr
                        key={barang.id}
                        className="transition hover:bg-[#f9fbfa]"
                      >
                        <td className="px-6 py-4">
                          <div className="flex min-w-[240px] items-center gap-4">
                            <img
                              src={barang.gambar || FOTO_PENGGANTI}
                              alt={barang.nama}
                              onError={(e) => {
                                e.currentTarget.src = FOTO_PENGGANTI;
                              }}
                              className="h-[88px] w-[88px] shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                            />

                            <div className="min-w-0">
                              <p className="break-words text-sm font-bold text-slate-800">
                                {barang.nama}
                              </p>

                              <p className="mt-1 text-[10px] text-slate-400">
                                ID Barang #{barang.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="whitespace-nowrap rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
                            {barang.kategori}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {idEdit === barang.id ? (
                            <input
                              type="number"
                              min="1"
                              value={editHarga}
                              onChange={(e) => setEditHarga(e.target.value)}
                              className="w-28 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                            />
                          ) : (
                            <p className="whitespace-nowrap text-sm font-bold text-slate-800">
                              {formatRupiah(barang.harga)}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {idEdit === barang.id ? (
                            <input
                              type="number"
                              min="0"
                              value={editJumlah}
                              onChange={(e) => setEditJumlah(e.target.value)}
                              className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-xs"
                            />
                          ) : (
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-700">
                              {barang.jumlah} unit
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ${
                              barang.tersedia
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                barang.tersedia
                                  ? 'bg-emerald-500'
                                  : 'bg-amber-500'
                              }`}
                            />

                            {barang.tersedia ? 'Tersedia' : 'Habis'}
                          </span>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            {idEdit === barang.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => simpanEdit(barang.id)}
                                  className="rounded-lg bg-emerald-600 px-3 py-2 text-[10px] font-bold text-white hover:bg-emerald-700"
                                >
                                  Simpan
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setIdEdit(null)}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600 hover:bg-slate-50"
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => mulaiEdit(barang)}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                                >
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(barang)}
                                  className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                                >
                                  Status
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleHapus(barang.id)}
                                  className="rounded-lg border border-red-100 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                                >
                                  Hapus
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-[#fbfcfb] px-5 py-4 sm:flex-row sm:items-center sm:px-7">
              <p className="text-[11px] text-slate-400">
                Menampilkan {daftarBarang.length} data barang
              </p>

              <p className="text-[11px] font-semibold text-slate-500">
                INVENTARIS UKM MANAGEMENT SYSTEM
              </p>
            </div>
          </section>

          <footer className="pb-5 text-center text-[11px] text-slate-400">
            © 2026 Inventaris UKM. All rights reserved.
          </footer>
        </div>
      </div>
    </main>
  );
}
