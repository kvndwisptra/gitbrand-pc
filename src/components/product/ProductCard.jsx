import Image from "next/image";
import Link from "next/link";

import {
  Package,
  ShoppingCart,
} from "lucide-react";

import {
  formatCurrency,
  getProductImage,
} from "@/lib/utils";

export default function ProductCard({
  product,
  onAdd,
}) {
  const image =
    product.product_images?.find(
      (item) => item.is_primary
    ) || product.product_images?.[0];

  const hasDiscount = product.discount_percent > 0;

  const isAvailable = product.stock > 0;

  const isLowStock =
    product.stock > 0 && product.stock <= 5;

  return (
    <article className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#292929] bg-[#151515] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#18C425] hover:shadow-[0_0_25px_rgba(24,196,37,0.16)]">

      {/* Product Image */}

      <Link
        href={`/products/${product.slug}`}
        className="block"
      >
        <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[#1E1E1E] p-4 md:p-6">

          {/* Background Glow */}

          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_75%)]" />

          {/* Discount Badge */}

          {hasDiscount && (
            <span className="absolute top-3 left-3 z-10 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-md md:text-xs">
              -{product.discount_percent}%
            </span>
          )}

          {/* Product Photo */}

          {image ? (
            <Image
              src={getProductImage(
                image.storage_path
              )}
              alt={image.alt_text || product.name}
              width={400}
              height={400}
              unoptimized
              className={`relative h-full w-full object-contain transition-transform duration-500 group-hover:scale-110 ${
                !isAvailable
                  ? "opacity-40 grayscale"
                  : ""
              }`}
            />
          ) : (
            <div className="relative flex flex-col items-center gap-4 text-[#505050]">
              <Package
                size={65}
                strokeWidth={1.2}
              />

              <span className="text-xs font-semibold tracking-widest uppercase">
                {product.brand}
              </span>
            </div>
          )}

          {/* Out of Stock Overlay */}

          {!isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span className="rounded-xl border border-white/10 bg-black/80 px-5 py-2 text-sm font-semibold text-white">
                Stok Habis
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Product Information */}

      <div className="flex flex-1 flex-col p-3.5 md:p-5">

        {/* Brand */}

        <p className="truncate text-[10px] font-semibold tracking-[0.15em] text-[#929292] uppercase md:text-xs">
          {product.brand}
        </p>

        {/* Product Name */}

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-white transition-colors duration-200 hover:text-[#18C425] md:min-h-12 md:text-base md:leading-6"
        >
          {product.name}
        </Link>

        {/* Product Price */}

        <div className="mt-3">

          <div className="min-h-5">
            {hasDiscount && (
              <p className="text-[11px] text-[#858585] line-through md:text-xs">
                {formatCurrency(product.price)}
              </p>
            )}
          </div>

          <p className="mt-0.5 text-base font-extrabold tracking-tight text-[#18C425] md:text-xl">
            {formatCurrency(product.sale_price)}
          </p>
        </div>

        {/* Divider */}

        <div className="mt-4 h-px w-full bg-[#292929]" />

        {/* Stock and Cart */}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex items-center gap-1.5">

            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                !isAvailable
                  ? "bg-red-500"
                  : isLowStock
                    ? "bg-amber-400"
                    : "bg-[#18C425]"
              }`}
            />

            <span
              className={`text-[10px] font-medium md:text-xs ${
                !isAvailable
                  ? "text-red-400"
                  : isLowStock
                    ? "text-amber-400"
                    : "text-[#A3A3A3]"
              }`}
            >
              {!isAvailable
                ? "Stok habis"
                : isLowStock
                  ? `Sisa ${product.stock}`
                  : `Stok ${product.stock}`}
            </span>
          </div>

          <button
            type="button"
            disabled={!isAvailable}
            onClick={() => onAdd(product)}
            aria-label={`Tambahkan ${product.name} ke keranjang`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#18C425]/30 bg-[#18C425]/10 text-[#18C425] transition-all duration-300 hover:scale-105 hover:bg-[#18C425] hover:text-black hover:shadow-[0_0_15px_rgba(24,196,37,0.35)] disabled:cursor-not-allowed disabled:border-[#303030] disabled:bg-[#242424] disabled:text-[#555555] disabled:hover:scale-100 disabled:hover:shadow-none md:h-11 md:w-11"
          >
            <ShoppingCart
              size={19}
              strokeWidth={1.9}
            />
          </button>
        </div>
      </div>
    </article>
  );
}