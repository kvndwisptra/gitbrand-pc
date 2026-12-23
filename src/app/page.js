import { connection } from "next/server";
import { Suspense } from "react";

import { createClient } from "@/lib/supabase/server";
import ProductSection from "@/components/home/ProductSection";
import Loading from "./loading";

async function getStoreData() {
  await connection();

  const supabase = await createClient();

  const currentTime = new Date().toISOString();

  const [products, categories, banners] =
    await Promise.all([
      supabase
        .from("products")
        .select("*, product_images(*)")
        .eq("is_active", true)
        .order("discount_percent", {
          ascending: false,
        })
        .order("name"),

      supabase
        .from("categories")
        .select("*")
        .order("sort_order"),

      supabase
        .from("banners")
        .select("*")
        .eq("is_active", true)
        .lte("start_date", currentTime)
        .or(`end_date.is.null,end_date.gt.${currentTime}`)
        .order("sort_order"),
    ]);

  return {
    products,
    categories,
    banners,
  };
}

async function StoreContent() {
  const { products, categories, banners } =
    await getStoreData();

  if (products.error || categories.error || banners.error) {
    return (
      <main className="container-store py-20">
        <p className="error-message">
          Katalog gagal dimuat. Silakan coba kembali.
        </p>
      </main>
    );
  }

  return (
    <ProductSection
      products={products.data}
      categories={categories.data}
      banners={banners.data}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<Loading />}>
      <StoreContent />
    </Suspense>
  );
}