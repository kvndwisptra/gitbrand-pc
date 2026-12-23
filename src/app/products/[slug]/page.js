import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import ProductDetail from "@/components/product/ProductDetail";
import PageContainer from "@/components/ui/PageContainer";
import Loading from "@/app/loading";

async function ProductContent({ params }) {
  await connection();

  const { slug } = await params;

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(`
      *,
      categories (
        id,
        name,
        slug
      ),
      product_images (
        id,
        storage_path,
        alt_text,
        is_primary,
        sort_order
      )
    `)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    return (
      <PageContainer>
        <div className="store-card text-center">
          <h1 className="section-title">
            Produk gagal dimuat
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Terjadi kesalahan saat mengambil data produk.
            Silakan coba kembali.
          </p>
        </div>
      </PageContainer>
    );
  }

  if (!product) {
    notFound();
  }

  const { data: relatedProducts } = await supabase
    .from("products")
    .select(`
      *,
      product_images (
        id,
        storage_path,
        alt_text,
        is_primary,
        sort_order
      )
    `)
    .eq("category_id", product.category_id)
    .eq("is_active", true)
    .neq("id", product.id)
    .limit(4);

  return (
    <PageContainer>
      <ProductDetail
        key={product.id}
        product={product}
        relatedProducts={relatedProducts || []}
      />
    </PageContainer>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<Loading />}>
      <ProductContent params={params} />
    </Suspense>
  );
}