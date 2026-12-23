import { createClient } from "@/lib/supabase/client";

export async function getProductsByIds(ids) {
  if (!ids.length) return [];

  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      brand,
      price,
      sale_price,
      stock,
      product_images (
        storage_path,
        is_primary,
        sort_order
      )
    `)
    .in("id", ids)
    .eq("is_active", true);

  if (error) throw error;

  return data;
}

export async function getCategories() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order");

  if (error) throw error;

  return data;
}

export async function getAdminProducts() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("products")
    .select("*, categories(name), product_images(*)")
    .order("created_at", {
      ascending: false,
    });

  if (error) throw error;

  return data;
}

export async function saveProduct(product, id = null) {
  const supabase = createClient();

  const query = id
    ? supabase.from("products").update(product).eq("id", id)
    : supabase.from("products").insert(product);

  const { data, error } = await query
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function deleteProduct(id) {
  const supabase = createClient();

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) throw error;
}

export async function uploadProductImage(
  file,
  productId,
  sortOrder,
  isPrimary
) {
  const supabase = createClient();

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Format gambar tidak didukung.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }

  const extension = file.type.split("/")[1];

  const path = `${productId}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(path, file);

  if (uploadError) throw uploadError;

  const { error } = await supabase
    .from("product_images")
    .insert({
      product_id: productId,
      storage_path: path,
      sort_order: sortOrder,
      is_primary: isPrimary,
    });

  if (error) {
    await supabase.storage
      .from("product-images")
      .remove([path]);

    throw error;
  }
}