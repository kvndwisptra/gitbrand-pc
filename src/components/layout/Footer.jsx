import Link from "next/link";
import { Cpu } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-14 bg-slate-950 text-white">
      <div className="container-store py-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2"
            >
              <Cpu
                size={28}
                className="text-[#76B900]"
              />

              <span className="text-2xl font-extrabold">
                Gitbrand
                <span className="text-[#76B900]">
                  PC
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-gray-400">
              Temukan laptop dan komponen komputer untuk
              kebutuhan gaming, produktivitas dan rakitan
              impianmu.
            </p>
          </div>

          <div>
            <h3 className="font-semibold">
              Jelajahi
            </h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-400">
              <Link
                href="/"
                className="hover:text-[#76B900]"
              >
                Beranda
              </Link>

              <Link
                href="/#produk"
                className="hover:text-[#76B900]"
              >
                Katalog Produk
              </Link>

              <Link
                href="/cart"
                className="hover:text-[#76B900]"
              >
                Keranjang Belanja
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold">
              Akun
            </h3>

            <div className="mt-4 flex flex-col gap-3 text-sm text-gray-400">
              <Link
                href="/profile"
                className="hover:text-[#76B900]"
              >
                Profil Saya
              </Link>

              <Link
                href="/orders"
                className="hover:text-[#76B900]"
              >
                Riwayat Pesanan
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-semibold">
              Informasi
            </h3>

            <p className="mt-4 max-w-xs text-sm leading-6 text-gray-400">
              Website demonstrasi e-commerce. Seluruh
              transaksi pembayaran dan pengiriman
              merupakan simulasi.
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-sm text-gray-500">
          © 2026 Gitbrand PC. All rights reserved.
        </div>
      </div>
    </footer>
  );
}