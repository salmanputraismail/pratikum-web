import { NextResponse } from 'next/server';
import { getSemuaBarang, setSemuaBarang } from '@/lib/inventarisStore';

function tidakDitemukan(id) {
  return NextResponse.json(
    { pesan: `Barang dengan ID ${id} tidak ditemukan.` },
    { status: 404 }
  );
}

// GET /api/barang/:id
export async function GET(_request, { params }) {
  const { id } = await params; // Wajib await params di Next.js 16
  const barang = getSemuaBarang().find((b) => b.id === Number(id));

  if (!barang) return tidakDitemukan(id);
  return NextResponse.json({ data: barang }, { status: 200 });
}

// PATCH /api/barang/:id (ubah sebagian field: tersedia, harga, jumlah)
export async function PATCH(request, { params }) {
  const { id } = await params;
  const barang = getSemuaBarang().find((b) => b.id === Number(id));

  if (!barang) return tidakDitemukan(id);

  try {
    const body = await request.json();

    if (body.harga !== undefined && !(typeof body.harga === 'number' && body.harga > 0)) {
      return NextResponse.json({ pesan: 'Harga harus berupa angka lebih dari 0.' }, { status: 400 });
    }
    if (
      body.jumlah !== undefined &&
      !(Number.isInteger(body.jumlah) && body.jumlah >= 0)
    ) {
      return NextResponse.json(
        { pesan: 'Jumlah harus berupa bilangan bulat 0 atau lebih.' },
        { status: 400 }
      );
    }

    if (typeof body.harga === 'number') barang.harga = body.harga;
    if (typeof body.jumlah === 'number') {
      barang.jumlah = body.jumlah;
      barang.tersedia = body.jumlah > 0;
    }
    if (typeof body.tersedia === 'boolean') barang.tersedia = body.tersedia;

    return NextResponse.json(
      { pesan: 'Data barang berhasil diperbarui.', data: barang },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ pesan: 'Format JSON tidak valid.' }, { status: 400 });
  }
}

// DELETE /api/barang/:id
export async function DELETE(_request, { params }) {
  const { id } = await params;
  const daftarBarang = getSemuaBarang();

  if (!daftarBarang.some((b) => b.id === Number(id))) return tidakDitemukan(id);

  setSemuaBarang(daftarBarang.filter((b) => b.id !== Number(id)));
  return NextResponse.json(
    { pesan: `Barang dengan ID ${id} berhasil dihapus.` },
    { status: 200 }
  );
}
