"use client";

import Link from "next/link";
import Image from "next/image";

import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  Package,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

import {
  formatCurrency,
  getProductImage,
} from "@/lib/utils";

import PageContainer from "@/components/ui/PageContainer";
import Loading from "@/app/loading";

export default function CartPage() {
  const {
    items,
    subtotal,
    discount,
    total,
    error,
    loading,
    updateQuantity,
    removeItem,
  } = useCart();

  const { user } = useAuth();

  if (loading) return <Loading />;

  return (
    <PageContainer>
      <h1 className="page-title mb-7">
        Keranjang Belanja
      </h1>

      {error && (
        <p className="error-message mb-5">{error}</p>
      )}

      {!items.length ? (
        <div className="store-card flex flex-col items-center py-20">
          <ShoppingCart
            size={65}
            className="text-gray-300"
          />

          <h2 className="section-title mt-5">
            Keranjang masih kosong
          </h2>

          <Link href="/" className="btn-primary mt-6">
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const image =
                item.product_images?.find(
                  (image) => image.is_primary
                ) || item.product_images?.[0];

              return (
                <article
                  key={item.id}
                  className="store-card flex flex-wrap items-center gap-4"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gray-50 p-2 md:h-28 md:w-28">
                    {image ? (
                      <Image
                        src={getProductImage(
                          image.storage_path
                        )}
                        alt={item.name}
                        width={120}
                        height={120}
                        unoptimized
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package
                        size={38}
                        className="text-gray-300"
                      />
                    )}
                  </div>

                  <div className="min-w-36 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-semibold hover:text-green-700"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-2 text-sm font-semibold text-green-700">
                      {formatCurrency(item.sale_price)}
                    </p>

                    <div className="mt-3 flex w-fit items-center gap-3 rounded-lg border border-gray-200">
                      <button
                        aria-label="Kurangi jumlah"
                        disabled={item.quantity <= 1}
                        className="p-2 disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity - 1
                          )
                        }
                      >
                        <Minus size={16} />
                      </button>

                      {item.quantity}

                      <button
                        aria-label="Tambah jumlah"
                        disabled={
                          item.quantity >=
                          Math.min(item.stock, 999)
                        }
                        className="p-2 disabled:opacity-30"
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity + 1
                          )
                        }
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                    <strong>
                      {formatCurrency(
                        item.sale_price * item.quantity
                      )}
                    </strong>

                    <button
                      aria-label={`Hapus ${item.name}`}
                      onClick={() => removeItem(item.id)}
                      className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </article>
              );
            })}

            <Link
              href="/"
              className="inline-block text-sm font-semibold text-green-700"
            >
              ← Lanjut Belanja
            </Link>
          </div>

          <aside className="store-card space-y-5 lg:sticky lg:top-28">
            <h2 className="section-title">
              Ringkasan Belanja
            </h2>

            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between text-sm text-green-700">
              <span>Diskon</span>
              <span>-{formatCurrency(discount)}</span>
            </div>

            <hr className="border-gray-200" />

            <div className="flex justify-between font-bold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <p className="text-xs text-gray-500">
              Ongkos kirim dihitung saat checkout.
            </p>

            <Link
              href={
                user
                  ? "/checkout"
                  : "/login?next=/checkout"
              }
              className="btn-primary w-full"
            >
              Checkout
            </Link>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}