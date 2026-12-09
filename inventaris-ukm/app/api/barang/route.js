import { NextResponse } from 'next/server';
import { getSemuaBarang } from '@/lib/inventarisStore';

// GET /api/barang, /api/barang?cari=kaos, atau /api/barang?kategori=Peralatan
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const kataKunci = (searchParams.get('cari') || '').trim().toLowerCase();
  const kategori = (searchParams.get('kategori') || '').trim();

  let hasil = getSemuaBarang();

  if (kataKunci) {
    hasil = hasil.filter((b) => b.nama.toLowerCase().includes(kataKunci));
  }
  if (kategori && kategori !== 'Semua') {
    hasil = hasil.filter((b) => b.kategori.toLowerCase() === kategori.toLowerCase());
  }

  return NextResponse.json({ total: hasil.length, data: hasil }, { status: 200 });
}

// POST /api/barang untuk menambah barang baru
export async function POST(request) {
  try {
    const body = await request.json();
    const nama = (body.nama || '').trim();
    const kategori = (body.kategori || 'Merchandise').trim();
    const harga = Number(body.harga);
    const jumlah = body.jumlah === undefined || body.jumlah === '' ? 0 : Number(body.jumlah);

    if (!nama || !harga || harga <= 0) {
      return NextResponse.json({ pesan: 'Nama barang wajib diisi dan harga harus lebih dari 0.' }, { status: 400 });
    }
    if (!Number.isInteger(jumlah) || jumlah < 0) {
      return NextResponse.json({ pesan: 'Jumlah harus berupa bilangan bulat 0 atau lebih.' }, { status: 400 });
    }

    const daftarBarang = getSemuaBarang();
    const idBaru = daftarBarang.length > 0 ? Math.max(...daftarBarang.map((b) => b.id)) + 1 : 1;

    const barangBaru = { id: idBaru, nama, kategori, jumlah, harga, tersedia: jumlah > 0 };
    daftarBarang.push(barangBaru);

    return NextResponse.json({ pesan: 'Barang berhasil ditambahkan.', data: barangBaru }, { status: 201 });
  } catch {
    return NextResponse.json({ pesan: 'Format JSON tidak valid.' }, { status: 400 });
  }
}
