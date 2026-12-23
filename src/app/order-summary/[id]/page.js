"use client";

import {
  Suspense,
  useCallback,
  useEffect,
  useState,
} from "react";

import { useParams } from "next/navigation";

import Link from "next/link";

import {
  CheckCircle2,
  Clock,
  ArrowLeft,
  MapPin,
  CreditCard,
  Package,
  Truck,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "@/context/AuthContext";

import {
  getOrderById,
  simulatePayment,
} from "@/services/orderService";

import {
  formatCurrency,
  formatDate,
} from "@/lib/utils";

import {
  COURIERS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
} from "@/constants/checkout";

import PageContainer from "@/components/ui/PageContainer";

import OrderTracking from "@/components/order/OrderTracking";

import Loading from "@/app/loading";

function OrderContent() {
  const { id } = useParams();

  const { user, isAdmin, loading } = useAuth();

  const [order, setOrder] = useState(null);

  const [error, setError] = useState("");

  const [processing, setProcessing] =
    useState(false);

  const loadOrder = useCallback(async () => {
    if (!user || !id) return;

    try {
      const data = await getOrderById(id);

      setOrder(data);
      setError("");
    } catch {
      setError(
        "Pesanan tidak ditemukan atau akses ditolak."
      );
    }
  }, [id, user]);

  useEffect(() => {
    const timer = setTimeout(loadOrder, 0);

    return () => clearTimeout(timer);
  }, [loadOrder]);

  useEffect(() => {
    if (
      order &&
      window.location.hash === "#tracking"
    ) {
      const timer = setTimeout(() => {
        document
          .getElementById("tracking")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [order]);

  async function handlePayment() {
    if (processing) return;

    setProcessing(true);
    setError("");

    try {
      await simulatePayment(id);

      await loadOrder();
    } catch {
      setError(
        "Pembayaran gagal. Periksa stok atau koneksi."
      );
    } finally {
      setProcessing(false);
    }
  }

  if (loading) return <Loading />;

  if (!user) {
    return (
      <PageContainer>
        <div className="store-card py-16 text-center">
          <h1 className="section-title">
            Silakan masuk terlebih dahulu
          </h1>

          <Link
            href="/login?next=/orders"
            className="btn-primary mt-5"
          >
            Masuk
          </Link>
        </div>
      </PageContainer>
    );
  }

  if (!order && error) {
    return (
      <PageContainer>
        <p className="error-message">
          {error}
        </p>

        <Link
          href="/orders"
          className="btn-secondary mt-5"
        >
          Kembali
        </Link>
      </PageContainer>
    );
  }

  if (!order) return <Loading />;

  const pending =
    order.payment_status === "pending";

  const completed =
    order.status === "completed";

  const isCOD =
    order.payment_method === "cod";

  const isOwner =
    user.id === order.user_id;

  const payment = PAYMENT_METHODS.find(
    (item) => item.id === order.payment_method
  );

  const courier = COURIERS.find(
    (item) => item.id === order.courier
  );

  return (
    <PageContainer>
      <div className="mx-auto max-w-6xl">
        {/* Navigation */}

        <Link
          href={
            isAdmin && !isOwner
              ? "/admin"
              : "/orders"
          }
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-green-700"
        >
          <ArrowLeft size={18} />
          Kembali ke Pesanan
        </Link>

        {/* Order Header */}

        <section className="store-card mb-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div
                className={`rounded-2xl p-4 ${
                  pending
                    ? "bg-amber-50 text-amber-600"
                    : "bg-green-50 text-green-600"
                }`}
              >
                {pending ? (
                  <Clock size={32} />
                ) : (
                  <CheckCircle2 size={32} />
                )}
              </div>

              <div>
                <h1 className="text-xl font-bold md:text-2xl">
                  {completed
                    ? "Pesanan Selesai"
                    : pending
                      ? "Menunggu Pembayaran"
                      : isCOD
                        ? "Pesanan COD Dibuat"
                        : "Pembayaran Berhasil"}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  {order.order_number}
                </p>

                <p className="mt-1 text-xs text-gray-400">
                  {formatDate(order.created_at)}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                pending
                  ? "bg-amber-100 text-amber-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {PAYMENT_STATUS[order.payment_status]}
            </span>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main Content */}

          <div className="space-y-6 lg:col-span-2">
            {/* Tracking */}

            <OrderTracking
              order={order}
              onOrderUpdated={loadOrder}
              canConfirm={isOwner}
            />

            {/* Delivery Address */}

            <section className="store-card">
              <div className="mb-5 flex items-center gap-3">
                <MapPin
                  size={22}
                  className="text-green-600"
                />

                <h2 className="section-title">
                  Informasi Pengiriman
                </h2>
              </div>

              <p className="font-semibold">
                {order.buyer_name}
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {order.phone || "-"}
              </p>

              <p className="mt-3 text-sm leading-6 whitespace-pre-line text-gray-600">
                {order.address}
              </p>

              <hr className="my-5 border-gray-100" />

              <div className="flex items-center gap-3">
                <Truck
                  size={20}
                  className="text-green-600"
                />

                <div>
                  <p className="text-xs text-gray-500">
                    Jasa Pengiriman
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {courier?.name}
                  </p>
                </div>
              </div>
            </section>

            {/* Product Details */}

            <section className="store-card">
              <div className="mb-6 flex items-center gap-3">
                <Package
                  size={22}
                  className="text-green-600"
                />

                <h2 className="section-title">
                  Detail Produk
                </h2>
              </div>

              <div className="divide-y divide-gray-100">
                {order.order_items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gray-50 sm:flex">
                        <Package
                          size={25}
                          className="text-gray-400"
                        />
                      </div>

                      <div>
                        <p className="text-sm font-semibold">
                          {item.product_name}
                        </p>

                        <p className="mt-2 text-xs text-gray-500">
                          {item.quantity} ×{" "}
                          {formatCurrency(
                            item.unit_price
                          )}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-bold">
                      {formatCurrency(
                        item.line_total
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Order Summary */}

          <aside className="store-card space-y-5 lg:sticky lg:top-28">
            <h2 className="section-title">
              Ringkasan Pembayaran
            </h2>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <CreditCard
                size={23}
                className="text-green-600"
              />

              <div>
                <p className="text-xs text-gray-500">
                  Metode Pembayaran
                </p>

                <p className="mt-1 text-sm font-semibold">
                  {payment?.name}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-gray-500">
                  Subtotal
                </span>

                <span>
                  {formatCurrency(order.subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-green-700">
                <span>Diskon</span>

                <span>
                  -{formatCurrency(order.discount)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-500">
                  Ongkos Kirim
                </span>

                <span>
                  {formatCurrency(
                    order.shipping_fee
                  )}
                </span>
              </div>
            </div>

            <hr className="border-gray-200" />

            <div className="flex flex-wrap justify-between gap-3">
              <span className="font-bold">
                Total Pembayaran
              </span>

              <span className="text-lg font-extrabold text-green-700">
                {formatCurrency(order.total)}
              </span>
            </div>

            {error && (
              <p className="error-message">
                {error}
              </p>
            )}

            {pending && isOwner && (
              <button
                disabled={processing}
                onClick={handlePayment}
                className="btn-primary w-full"
              >
                {processing ? (
                  <>
                    <LoaderCircle
                      size={19}
                      className="animate-spin"
                    />

                    Memproses...
                  </>
                ) : (
                  "Simulasikan Pembayaran"
                )}
              </button>
            )}

            <Link
              href="/"
              className="btn-secondary w-full"
            >
              Lanjut Belanja
            </Link>

            <p className="rounded-xl bg-gray-50 p-4 text-xs leading-5 text-gray-500">
              Website ini menggunakan sistem simulasi.
              Tidak ada transaksi keuangan maupun
              pengiriman barang sungguhan.
            </p>
          </aside>
        </div>
      </div>
    </PageContainer>
  );
}

export default function OrderSummaryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <OrderContent />
    </Suspense>
  );
}