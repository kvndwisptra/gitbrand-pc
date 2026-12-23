"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Package,
  ImageIcon,
  ShoppingBag,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import ProductManager from "@/components/admin/ProductManager";
import BannerManager from "@/components/admin/BannerManager";

import { getOrders } from "@/services/orderService";

import {
  formatCurrency,
  formatDate,
} from "@/lib/utils";

import { PAYMENT_STATUS } from "@/constants/checkout";

import PageContainer from "@/components/ui/PageContainer";
import Loading from "@/app/loading";

const menus = [
  {
    id: "products",
    label: "Produk",
    icon: Package,
  },
  {
    id: "banners",
    label: "Banner",
    icon: ImageIcon,
  },
  {
    id: "orders",
    label: "Pesanan",
    icon: ShoppingBag,
  },
];

function OrderManager() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    let active = true;

    getOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) setOrders(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (orders === null) return <Loading />;

  if (orders === false) {
    return (
      <p className="error-message">
        Daftar pesanan gagal dimuat.
      </p>
    );
  }

  return (
    <section className="space-y-5">
      <h2 className="section-title">
        Manajemen Pesanan
      </h2>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4">Nomor</th>
              <th className="p-4">Pembeli</th>
              <th className="p-4">Tanggal</th>
              <th className="p-4">Total</th>
              <th className="p-4">Pembayaran</th>
              <th className="p-4">Detail</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-t border-gray-100"
              >
                <td className="p-4 font-medium">
                  {order.order_number}
                </td>

                <td className="p-4">
                  {order.buyer_name}
                </td>

                <td className="p-4">
                  {formatDate(order.created_at)}
                </td>

                <td className="p-4">
                  {formatCurrency(order.total)}
                </td>

                <td className="p-4">
                  {PAYMENT_STATUS[order.payment_status]}
                </td>

                <td className="p-4">
                  <Link
                    href={`/order-summary/${order.id}`}
                    className="font-semibold text-green-700"
                  >
                    Lihat
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!orders.length && (
          <p className="p-8 text-center text-gray-500">
            Belum ada pesanan.
          </p>
        )}
      </div>
    </section>
  );
}

export default function AdminPage() {
  const { user, isAdmin, loading } = useAuth();

  const [activeMenu, setActiveMenu] =
    useState("products");

  if (loading) return <Loading />;

  if (!user) {
    return (
      <PageContainer>
        <div className="store-card text-center">
          <h1 className="section-title">
            Masuk sebagai administrator
          </h1>

          <Link
            href="/login?next=/admin"
            className="btn-primary mt-5"
          >
            Masuk
          </Link>
        </div>
      </PageContainer>
    );
  }

  if (!isAdmin) {
    return (
      <PageContainer>
        <div className="store-card py-20 text-center">
          <ShieldAlert
            size={60}
            className="mx-auto text-red-500"
          />

          <h1 className="page-title mt-5">
            Akses Ditolak
          </h1>

          <p className="mt-3 text-gray-500">
            Halaman ini hanya tersedia untuk administrator.
          </p>

          <Link href="/" className="btn-primary mt-6">
            Kembali ke Beranda
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <div className="mb-8">
        <h1 className="page-title">
          Dashboard Admin
        </h1>

        <p className="mt-2 text-gray-500">
          Kelola katalog, promosi dan pesanan Gitbrand PC.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="flex gap-2 overflow-x-auto rounded-2xl bg-slate-950 p-3 lg:sticky lg:top-28 lg:flex-col">
          {menus.map((menu) => {
            const Icon = menu.icon;

            return (
              <button
                key={menu.id}
                onClick={() => setActiveMenu(menu.id)}
                className={`flex items-center gap-3 rounded-xl px-5 py-3 text-sm font-semibold ${
                  activeMenu === menu.id
                    ? "bg-[#76B900] text-white"
                    : "text-gray-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={19} />
                {menu.label}
              </button>
            );
          })}
        </aside>

        <div className="min-w-0">
          {activeMenu === "products" && (
            <ProductManager />
          )}

          {activeMenu === "banners" && (
            <BannerManager />
          )}

          {activeMenu === "orders" && (
            <OrderManager />
          )}
        </div>
      </div>
    </PageContainer>
  );
}