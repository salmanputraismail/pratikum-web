
const dataAwal = [
  {
    id: 1,
    nama: 'Kaos Himpunan',
    kategori: 'Merchandise',
    jumlah: 40,
    harga: 75000,
    tersedia: true,
    gambar: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  },
  {
    id: 2,
    nama: 'Tumbler UKM',
    kategori: 'Merchandise',
    jumlah: 15,
    harga: 55000,
    tersedia: true,
    gambar: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600',
  },
  {
    id: 3,
    nama: 'Kabel Roll 10 Meter',
    kategori: 'Peralatan',
    jumlah: 0,
    harga: 90000,
    tersedia: false,
    gambar: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
  },
];

// Memakai globalThis agar data tidak ter-reset saat Hot Reload
if (!globalThis.inventarisUkmStore) {
  globalThis.inventarisUkmStore = dataAwal.map((b) => ({ ...b }));
} else {
  // Menambahkan foto pada data lama yang belum memiliki gambar
  globalThis.inventarisUkmStore = globalThis.inventarisUkmStore.map((barang) => {
    const dataDefault = dataAwal.find((b) => b.id === barang.id);

    return {
      ...dataDefault,
      ...barang,
      gambar: barang.gambar || dataDefault?.gambar || '',
    };
  });
}

export function getSemuaBarang() {
  return globalThis.inventarisUkmStore;
}

export function setSemuaBarang(daftarBaru) {
  globalThis.inventarisUkmStore = daftarBaru;
}
