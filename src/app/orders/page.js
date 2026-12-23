"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Package,
  Truck,
  ShoppingBag,
  ChevronRight,
  MapPin,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {
  getOrders,
  getShippingStatus,
} from "@/services/orderService";

import {
  formatCurrency,
  formatDate,
} from "@/lib/utils";

import {
  PAYMENT_STATUS,
  COURIERS,
} from "@/constants/checkout";

import PageContainer from "@/components/ui/PageContainer";
import Loading from "@/app/loading";

const tabs = [
  {
    id: "all",
    label: "Semua",
  },
  {
    id: "unpaid",
    label: "Belum Dibayar",
  },
  {
    id: "processing",
    label: "Dikemas",
  },
  {
    id: "shipping",
    label: "Dikirim",
  },
  {
    id: "arrived",
    label: "Tiba",
  },
  {
    id: "completed",
    label: "Selesai",
  },
];

export default function OrdersPage() {
  const { user, loading } = useAuth();

  const [orders, setOrders] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  const [currentTime, setCurrentTime] = useState(null);

  useEffect(() => {
    if (!user) return;

    let active = true;

    getOrders(user.id)
      .then((data) => {
        if (active) {
          setOrders(data);
        }
      })
      .catch(() => {
        if (active) {
          setOrders(false);
        }
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(Date.now());
    };

    const timer = setTimeout(updateTime, 0);

    const interval = setInterval(updateTime, 5000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  if (loading) return <Loading />;

  if (!user) {
    return (
      <PageContainer>
        <div className="store-card py-16 text-center">
          <ShoppingBag
            size={55}
            className="mx-auto text-gray-300"
          />

          <h1 className="section-title mt-5">
            Masuk untuk melihat pesanan
          </h1>

          <Link
            href="/login?next=/orders"
            className="btn-primary mt-6"
          >
            Masuk
          </Link>
        </div>
      </PageContainer>
    );
  }

  if (orders === null) return <Loading />;

  if (orders === false) {
    return (
      <PageContainer>
        <p className="error-message">
          Riwayat pesanan gagal dimuat.
        </p>
      </PageContainer>
    );
  }

  const filteredOrders = orders.filter((order) => {
    const shipping = getShippingStatus(
      order,
      currentTime
    );

    switch (activeTab) {
      case "unpaid":
        return shipping.step === -1;

      case "processing":
        return (
          shipping.step === 0 ||
          (order.courier === "pickup" &&
            shipping.step > 0 &&
            shipping.step < 5)
        );

      case "shipping":
        return (
          order.courier !== "pickup" &&
          shipping.step >= 1 &&
          shipping.step <= 4
        );

      case "arrived":
        return shipping.step === 5;

      case "completed":
        return shipping.step === 6;

      default:
        return true;
    }
  });

  return (
    <PageContainer>
      <div className="mx-auto max-w-5xl">
        <div className="mb-7">
          <h1 className="page-title">
            Pesanan Saya
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Pantau status pembayaran dan perjalanan
            pesanan Anda.
          </p>
        </div>

        {/* Filter Status */}

        <div className="hide-scrollbar mb-6 flex gap-2 overflow-x-auto rounded-2xl border border-gray-100 bg-white p-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-xl px-5 py-3 text-sm font-semibold ${
                activeTab === tab.id
                  ? "bg-green-600 text-white"
                  : "text-gray-500 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!filteredOrders.length && (
          <div className="store-card flex flex-col items-center py-20 text-center">
            <Package
              size={70}
              strokeWidth={1.2}
              className="text-gray-300"
            />

            <h2 className="section-title mt-5">
              Belum ada pesanan
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Tidak ada pesanan pada kategori ini.
            </p>

            <Link href="/" className="btn-primary mt-6">
              Mulai Belanja
            </Link>
          </div>
        )}

        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const shipping = getShippingStatus(
              order,
              currentTime
            );

            const courier = COURIERS.find(
              (item) => item.id === order.courier
            );

            const isPending =
              order.payment_status === "pending";

            const isCompleted =
              order.status === "completed";

            return (
              <article
                key={order.id}
                className="store-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-green-50 p-3 text-green-700">
                      <Package size={23} />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold md:text-base">
                        {order.order_number}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${shipping.color}`}
                  >
                    {shipping.label}
                  </span>
                </div>

                <hr className="my-5 border-gray-100" />

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-gray-500">
                      Total Belanja
                    </p>

                    <p className="mt-2 text-lg font-bold">
                      {formatCurrency(order.total)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Status Pembayaran
                    </p>

                    <p
                      className={`mt-2 text-sm font-semibold ${
                        isPending
                          ? "text-amber-600"
                          : "text-green-700"
                      }`}
                    >
                      {PAYMENT_STATUS[
                        order.payment_status
                      ]}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Pengiriman
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                      <Truck size={17} />

                      {courier?.name}
                    </p>
                  </div>
                </div>

                {!isPending && (
                  <div className="mt-6 rounded-xl bg-gray-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <MapPin
                          size={18}
                          className="shrink-0 text-green-600"
                        />

                        <div>
                          <p className="text-sm font-semibold">
                            {shipping.label}
                          </p>

                          {order.courier !== "pickup" && (
                            <p className="mt-1 text-xs text-gray-500">
                              Resi: {order.tracking_number}
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="text-sm font-bold text-green-700">
                        {shipping.progress}%
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-[#76B900] transition-all duration-700"
                        style={{
                          width: `${shipping.progress}%`,
                        }}
                      />
                    </div>

                    <p className="mt-3 text-xs text-gray-400">
                      Simulasi pengiriman
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <Link
                    href={`/order-summary/${order.id}`}
                    className="btn-secondary"
                  >
                    Detail Pesanan
                  </Link>

                  {isPending ? (
                    <Link
                      href={`/order-summary/${order.id}`}
                      className="btn-primary"
                    >
                      Bayar Sekarang
                      <ChevronRight size={17} />
                    </Link>
                  ) : !isCompleted ? (
                    <Link
                      href={`/order-summary/${order.id}#tracking`}
                      className="btn-primary"
                    >
                      <Truck size={18} />

                      {shipping.step === 5
                        ? "Konfirmasi Penerimaan"
                        : "Lacak Pesanan"}
                    </Link>
                  ) : (
                    <Link
                      href="/"
                      className="btn-primary"
                    >
                      Belanja Lagi
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
}