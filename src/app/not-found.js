import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center p-6 text-center">
      <h1 className="text-7xl font-extrabold text-green-600">
        404
      </h1>

      <h2 className="mt-5 text-2xl font-bold">
        Halaman tidak ditemukan
      </h2>

      <p className="mt-2 text-gray-500">
        Halaman atau produk yang kamu cari tidak tersedia.
      </p>

      <Link href="/" className="btn-primary mt-6">
        Kembali ke Beranda
      </Link>
    </main>
  );
}