"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";

import ProductGallery from "./ProductGallery";
import ProductCard from "./ProductCard";

import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/context/CartContext";

export default function ProductDetail({
  product,
  relatedProducts,
}) {
  const router = useRouter();

  const { addToCart, items, loading } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const existing = items.find(
    (item) => item.id === product.id
  );

  const available = Math.max(
    0,
    Math.min(product.stock, 999) -
      (existing?.quantity || 0)
  );

  const selectedQuantity = Math.min(
    quantity,
    available
  );

  function handleAdd(buyNow = false) {
    const success = addToCart(
      product,
      selectedQuantity
    );

    if (!success) {
      setMessage("Jumlah produk melebihi stok.");
      return;
    }

    if (buyNow) {
      router.push("/checkout");
      return;
    }

    setQuantity(1);
    setMessage("Produk berhasil masuk keranjang.");
  }

  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2 text-sm text-gray-500">
        <Link href="/">Beranda</Link>
        <span>/</span>
        <Link href="/#produk">
          {product.categories?.name}
        </Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <section className="store-card grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductGallery
          images={product.product_images}
          name={product.name}
        />

        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-widest text-green-700 uppercase">
            {product.brand}
          </p>

          <h1 className="mt-3 text-2xl font-bold md:text-4xl">
            {product.name}
          </h1>

          <div className="mt-6">
            <p className="text-3xl font-extrabold text-green-700">
              {formatCurrency(product.sale_price)}
            </p>

            {product.discount_percent > 0 && (
              <div className="mt-2 flex items-center gap-3">
                <span className="text-gray-400 line-through">
                  {formatCurrency(product.price)}
                </span>

                <span className="rounded-md bg-red-100 px-2 py-1 text-xs font-bold text-red-600">
                  -{product.discount_percent}%
                </span>
              </div>
            )}
          </div>

          <div className="my-6 border-t border-gray-100" />

          <p className="text-sm text-gray-600">
            Stok tersedia
            <strong className="ml-2 text-gray-900">
              {product.stock} unit
            </strong>
          </p>

          {available > 0 && (
            <div className="mt-5 flex w-fit items-center gap-5 rounded-xl border border-gray-200">
              <button
                aria-label="Kurangi jumlah"
                disabled={selectedQuantity <= 1}
                onClick={() =>
                  setQuantity(selectedQuantity - 1)
                }
                className="p-3 disabled:opacity-30"
              >
                <Minus size={18} />
              </button>

              <span className="font-semibold">
                {selectedQuantity}
              </span>

              <button
                aria-label="Tambah jumlah"
                disabled={selectedQuantity >= available}
                onClick={() =>
                  setQuantity(selectedQuantity + 1)
                }
                className="p-3 disabled:opacity-30"
              >
                <Plus size={18} />
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              disabled={loading || !available}
              onClick={() => handleAdd()}
              className="btn-secondary disabled:opacity-50"
            >
              <ShoppingCart size={18} />
              Keranjang
            </button>

            <button
              disabled={loading || !available}
              onClick={() => handleAdd(true)}
              className="btn-primary"
            >
              {product.stock
                ? available
                  ? "Beli Sekarang"
                  : "Batas Stok"
                : "Stok Habis"}
            </button>
          </div>

          {message && (
            <p role="status" className="mt-4 text-sm text-green-700">
              {message}
            </p>
          )}

          <Link
            href="/cart"
            className="mt-4 inline-block text-sm font-medium text-green-700"
          >
            Lihat keranjang →
          </Link>
        </div>
      </section>

      <section className="store-card mt-6">
        <h2 className="section-title">
          Deskripsi Produk
        </h2>

        <p className="mt-4 leading-7 whitespace-pre-line text-gray-600">
          {product.description}
        </p>
      </section>

      {relatedProducts.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title mb-5">
            Produk Sejenis
          </h2>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onAdd={(selected) => {
                  const success = addToCart(selected);

                  setMessage(
                    success
                      ? "Produk sejenis masuk keranjang."
                      : "Jumlah melebihi stok."
                  );
                }}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}