"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";

import HeroBanner from "./HeroBanner";
import CategoryList from "./CategoryList";
import ProductCard from "@/components/product/ProductCard";

import { useCart } from "@/context/CartContext";

export default function ProductSection({
  products,
  categories,
  banners,
}) {
  const searchParams = useSearchParams();

  const search = searchParams.get("q") || "";

  const { addToCart } = useCart();

  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("default");
  const [notification, setNotification] = useState("");

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification("");
    }, 2500);

    return () => clearTimeout(timer);
  }, [notification]);

  const filteredProducts = products.filter((product) => {
    const keyword = search.toLowerCase().trim();

    const matchesSearch =
      product.name.toLowerCase().includes(keyword) ||
      product.brand.toLowerCase().includes(keyword);

    const matchesCategory =
      !category || product.category_id === category;

    return matchesSearch && matchesCategory;
  });

  if (sort === "lowest") {
    filteredProducts.sort(
      (a, b) => a.sale_price - b.sale_price
    );
  }

  if (sort === "highest") {
    filteredProducts.sort(
      (a, b) => b.sale_price - a.sale_price
    );
  }

  if (sort === "discount") {
    filteredProducts.sort(
      (a, b) => b.discount_percent - a.discount_percent
    );
  }

  function handleAdd(product) {
    const success = addToCart(product);

    setNotification(
      success
        ? "Produk berhasil ditambahkan ke keranjang."
        : "Periksa stok atau tunggu keranjang selesai dimuat."
    );
  }

  return (
    <main className="container-store py-5 md:py-7">
      {!search && <HeroBanner banners={banners} />}

      <CategoryList
        categories={categories}
        selectedCategory={category}
        onSelect={(value) => {
          setCategory(value);

          document
            .getElementById("produk")
            ?.scrollIntoView();
        }}
      />

      <section
        id="produk"
        className="mt-9 scroll-mt-40"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="page-title">
              {search
                ? `Hasil pencarian "${search}"`
                : "Katalog Produk"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {filteredProducts.length} produk ditemukan
            </p>
          </div>

          <select
            value={sort}
            aria-label="Urutkan produk"
            onChange={(event) =>
              setSort(event.target.value)
            }
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm"
          >
            <option value="default">Urutkan Produk</option>
            <option value="lowest">Harga Terendah</option>
            <option value="highest">Harga Tertinggi</option>
            <option value="discount">Diskon Terbesar</option>
          </select>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={handleAdd}
              />
            ))}
          </div>
        ) : (
          <div className="store-card flex flex-col items-center py-20">
            <SearchX size={48} className="text-gray-300" />

            <h3 className="mt-4 font-semibold">
              Produk tidak ditemukan
            </h3>
          </div>
        )}
      </section>

      {notification && (
        <div
          role="status"
          className="fixed right-5 bottom-6 left-5 z-50 rounded-xl bg-gray-900 px-6 py-4 text-center text-sm text-white md:left-auto"
        >
          {notification}
        </div>
      )}
    </main>
  );
}