"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";

import { createOrder } from "@/services/orderService";

import {
  COURIERS,
  PAYMENT_METHODS,
} from "@/constants/checkout";

import PageContainer from "@/components/ui/PageContainer";
import Loading from "@/app/loading";

export default function CheckoutPage() {
  const router = useRouter();

  const { user, loading: authLoading } = useAuth();

  const {
    items,
    total,
    subtotal,
    discount,
    clearCart,
    loading: cartLoading,
    refreshCart,
  } = useCart();

  const [profile, setProfile] = useState(null);
  const [courier, setCourier] = useState("jne");
  const [payment, setPayment] = useState("bca_va");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const requestId = useRef(null);
  const submitting = useRef(false);

  const shipping =
    COURIERS.find((item) => item.id === courier)?.price || 0;

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/checkout");
      return;
    }

    if (!user) return;

    let active = true;

    const supabase = createClient();

    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) {
          setProfile(data || {});
        }
      });

    return () => {
      active = false;
    };
  }, [user, authLoading, router]);

  async function handleCheckout(event) {
    event.preventDefault();

    if (
      submitting.current ||
      !user ||
      !items.length
    ) {
      return;
    }

    const form = new FormData(event.currentTarget);

    const buyerName = form.get("name").trim();
    const address = form.get("address").trim();

    if (!buyerName || !address) {
      setError("Nama dan alamat wajib diisi.");
      return;
    }

    submitting.current = true;
    setProcessing(true);
    setError("");

    try {
      if (!requestId.current) {
        requestId.current = crypto.randomUUID();
      }

      const orderId = await createOrder({
        requestId: requestId.current,
        buyerName,
        phone: form.get("phone").trim(),
        address,
        courier,
        paymentMethod: payment,
        items,
      });

      clearCart();

      router.replace(`/order-summary/${orderId}`);
    } catch (error) {
      setError(
        error.message.includes("Stok")
          ? "Stok produk berubah. Periksa kembali keranjang."
          : "Gagal membuat pesanan. Periksa data pembeli."
      );

      await refreshCart();
    } finally {
      submitting.current = false;
      setProcessing(false);
    }
  }

  if (authLoading || cartLoading || !user || !profile) {
    return <Loading />;
  }

  if (!items.length) {
    return (
      <PageContainer>
        <div className="store-card text-center">
          <p>Keranjang kosong.</p>

          <Link href="/" className="btn-primary mt-5">
            Kembali Belanja
          </Link>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <h1 className="page-title mb-6">Checkout</h1>

      <p className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
        Mode simulasi. Gunakan data fiktif.
        Tidak ada transaksi uang sungguhan.
      </p>

      <form
        onSubmit={handleCheckout}
        className="grid items-start gap-6 lg:grid-cols-3"
      >
        <div className="space-y-5 lg:col-span-2">
          <section className="store-card space-y-5">
            <h2 className="section-title">
              Informasi Pembeli
            </h2>

            <label className="form-label">
              Nama lengkap

              <input
                name="name"
                defaultValue={profile.full_name || ""}
                required
                maxLength={120}
                className="form-input"
              />
            </label>

            <label className="form-label">
              Nomor telepon

              <input
                type="tel"
                name="phone"
                defaultValue={profile.phone || ""}
                maxLength={25}
                className="form-input"
              />
            </label>

            <label className="form-label">
              Alamat lengkap

              <textarea
                name="address"
                required
                rows={4}
                maxLength={600}
                defaultValue={profile.address || ""}
                className="form-input"
              />
            </label>
          </section>

          <section className="store-card space-y-4">
            <h2 className="section-title">
              Pilih Pengiriman
            </h2>

            {COURIERS.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 ${
                  courier === item.id
                    ? "border-green-600 bg-green-50"
                    : "border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  name="courier"
                  checked={courier === item.id}
                  onChange={() => setCourier(item.id)}
                  className="accent-green-600"
                />

                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    {item.name}
                  </p>

                  <p className="text-xs text-gray-500">
                    {item.estimate}
                  </p>
                </div>

                <span className="text-sm font-semibold">
                  {item.price
                    ? formatCurrency(item.price)
                    : "Gratis"}
                </span>
              </label>
            ))}
          </section>

          <section className="store-card">
            <h2 className="section-title mb-5">
              Metode Pembayaran
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHODS.map((item) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm ${
                    payment === item.id
                      ? "border-green-600 bg-green-50"
                      : "border-gray-200"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === item.id}
                    onChange={() => setPayment(item.id)}
                    className="accent-green-600"
                  />

                  {item.name}
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="store-card space-y-5 lg:sticky lg:top-28">
          <h2 className="section-title">
            Ringkasan Pesanan
          </h2>

          {items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-4 text-sm"
            >
              <span>
                {item.quantity} × {item.name}
              </span>

              <span>
                {formatCurrency(
                  item.sale_price * item.quantity
                )}
              </span>
            </div>
          ))}

          <hr className="border-gray-200" />

          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>

          <div className="flex justify-between text-sm text-green-700">
            <span>Diskon</span>
            <span>-{formatCurrency(discount)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span>Ongkos kirim</span>
            <span>{formatCurrency(shipping)}</span>
          </div>

          <hr className="border-gray-200" />

          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>

            <span className="text-green-700">
              {formatCurrency(total + shipping)}
            </span>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            disabled={processing}
            className="btn-primary w-full"
          >
            {processing
              ? "Memproses..."
              : "Buat Pesanan"}
          </button>
        </aside>
      </form>
    </PageContainer>
  );
}