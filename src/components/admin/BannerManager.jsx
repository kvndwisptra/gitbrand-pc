"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

export default function BannerManager() {
  const router = useRouter();

  const [supabase] = useState(() => createClient());

  const [banners, setBanners] = useState([]);
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const [bannerResult, productResult] =
      await Promise.all([
        supabase
          .from("banners")
          .select("*")
          .order("sort_order"),

        supabase
          .from("products")
          .select("id, name, slug")
          .eq("is_active", true)
          .order("name"),
      ]);

    if (bannerResult.error || productResult.error) {
      setMessage("Data banner gagal dimuat.");
      return;
    }

    setBanners(bannerResult.data);
    setProducts(productResult.data);
  }, [supabase]);

  useEffect(() => {
    const timer = setTimeout(loadData, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  async function saveBanner(event) {
    event.preventDefault();

    if (saving) return;

    const form = new FormData(event.currentTarget);

    const product = products.find(
      (item) => item.id === form.get("product")
    );

    const file = form.get("image");

    const payload = {
      title: form.get("title").trim(),
      subtitle: form.get("subtitle").trim(),
      button_text: form.get("button_text"),
      accent_color: form.get("accent"),
      background_color: form.get("background"),
      sort_order: Number(form.get("sort")),
      product_id: product?.id || null,
      target_url: product
        ? `/products/${product.slug}`
        : "/products",
      is_active: form.has("active"),
    };

    setSaving(true);

    try {
      if (file?.size > 0) {
        const allowed = [
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/avif",
        ];

        if (
          !allowed.includes(file.type) ||
          file.size > 5 * 1024 * 1024
        ) {
          setMessage("Periksa format dan ukuran gambar.");
          return;
        }

        const extension = file.type.split("/")[1];

        const path =
          `${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from("banners")
          .upload(path, file);

        if (error) throw error;

        payload.storage_path = path;
      }

      const query = editing.id
        ? supabase
            .from("banners")
            .update(payload)
            .eq("id", editing.id)
        : supabase.from("banners").insert(payload);

      const { error } = await query
        .select("id")
        .single();

      if (error) throw error;

      setMessage("Banner berhasil disimpan.");

      setEditing(null);

      await loadData();

      router.refresh();
    } catch {
      setMessage("Banner gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function removeBanner(id) {
    if (!window.confirm("Hapus banner ini?")) return;

    const { error } = await supabase
      .from("banners")
      .delete()
      .eq("id", id)
      .select("id")
      .single();

    if (error) {
      setMessage("Banner gagal dihapus.");
      return;
    }

    await loadData();

    router.refresh();
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title">
          Manajemen Banner
        </h2>

        <button
          onClick={() => setEditing({})}
          className="btn-primary"
        >
          Tambah Banner
        </button>
      </div>

      {message && (
        <p className="rounded-xl bg-gray-100 p-4 text-sm">
          {message}
        </p>
      )}

      {editing && (
        <form
          key={editing.id || "new"}
          onSubmit={saveBanner}
          className="store-card grid gap-5 md:grid-cols-2"
        >
          <label className="form-label">
            Judul banner

            <input
              name="title"
              required
              defaultValue={editing.title}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Subjudul

            <input
              name="subtitle"
              defaultValue={editing.subtitle}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Tulisan tombol

            <input
              name="button_text"
              required
              defaultValue={
                editing.button_text || "Lihat Produk"
              }
              className="form-input"
            />
          </label>

          <label className="form-label">
            Produk tujuan

            <select
              name="product"
              defaultValue={editing.product_id || ""}
              className="form-input"
            >
              <option value="">Semua produk</option>

              {products.map((product) => (
                <option
                  key={product.id}
                  value={product.id}
                >
                  {product.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-label">
            Warna aksen

            <input
              name="accent"
              type="color"
              defaultValue={
                editing.accent_color || "#76B900"
              }
              className="mt-2 block h-12 w-full rounded-xl"
            />
          </label>

          <label className="form-label">
            Warna background

            <input
              name="background"
              type="color"
              defaultValue={
                editing.background_color || "#101418"
              }
              className="mt-2 block h-12 w-full rounded-xl"
            />
          </label>

          <label className="form-label">
            Urutan banner

            <input
              name="sort"
              type="number"
              defaultValue={editing.sort_order ?? 0}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Gambar banner

            <input
              name="image"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="form-input"
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              name="active"
              type="checkbox"
              defaultChecked={editing.is_active ?? true}
              className="accent-green-600"
            />

            Banner aktif
          </label>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="btn-secondary"
            >
              Batal
            </button>

            <button
              disabled={saving}
              className="btn-primary"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {banners.map((banner) => (
          <article
            key={banner.id}
            className="overflow-hidden rounded-2xl bg-white shadow-sm"
          >
            <div
              className="min-h-40 p-6"
              style={{
                backgroundColor:
                  banner.background_color,
              }}
            >
              <h3
                className="text-xl font-bold"
                style={{
                  color: banner.accent_color,
                }}
              >
                {banner.title}
              </h3>

              <p className="mt-3 text-sm text-gray-200">
                {banner.subtitle}
              </p>
            </div>

            <div className="flex items-center justify-between p-4">
              <button
                onClick={() => setEditing(banner)}
                className="font-semibold text-blue-600"
              >
                Edit
              </button>

              <button
                onClick={() => removeBanner(banner.id)}
                className="font-semibold text-red-600"
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}