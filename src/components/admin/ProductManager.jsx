"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Pencil,
  Trash2,
  Plus,
} from "lucide-react";

import {
  getAdminProducts,
  getCategories,
  saveProduct,
  deleteProduct,
  uploadProductImage,
} from "@/services/productService";

import {
  createSlug,
  formatCurrency,
} from "@/lib/utils";

import { useRouter } from "next/navigation";

export default function ProductManager() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [productData, categoryData] =
        await Promise.all([
          getAdminProducts(),
          getCategories(),
        ]);

      setProducts(productData);
      setCategories(categoryData);
    } catch {
      setMessage("Gagal memuat data produk.");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadData, 0);

    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const form = new FormData(event.currentTarget);

    const name = form.get("name").trim();

    const product = {
      name,
      slug: editing?.slug || createSlug(name),
      brand: form.get("brand").trim(),
      category_id: form.get("category_id"),
      description: form.get("description").trim(),
      price: Number(form.get("price")),
      stock: Number(form.get("stock")),
      discount_percent: Number(form.get("discount")),
      is_active: form.has("active"),
    };

    const files = form
      .getAll("images")
      .filter((file) => file.size > 0);

    setSaving(true);
    setMessage("");

    let saved = false;

    try {
      const savedProduct = await saveProduct(
        product,
        editing?.id
      );

      saved = true;

      const existingImages =
        editing?.product_images || [];

      const imageOffset = Math.max(
        -1,
        ...existingImages.map((image) =>
          image.sort_order
        )
      ) + 1;

      for (const [index, file] of files.entries()) {
        await uploadProductImage(
          file,
          savedProduct.id,
          imageOffset + index,
          existingImages.length === 0 && index === 0
        );
      }

      setMessage("Produk berhasil disimpan.");

      setEditing(null);
      setShowForm(false);

      await loadData();

      router.refresh();
    } catch {
      if (saved) {
        setMessage(
          "Produk tersimpan, tetapi ada gambar yang gagal diunggah."
        );

        setShowForm(false);

        await loadData();
      } else {
        setMessage(
          "Produk gagal disimpan. Periksa data dan nama produk."
        );
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Hapus produk ${product.name}?`
    );

    if (!confirmed) return;

    try {
      await deleteProduct(product.id);

      setMessage("Produk berhasil dihapus.");

      await loadData();

      router.refresh();
    } catch {
      setMessage("Produk gagal dihapus.");
    }
  }

  const filteredProducts = products.filter((product) =>
    product.name
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="section-title">
            Manajemen Produk
          </h2>

          <p className="text-sm text-gray-500">
            {products.length} produk
          </p>
        </div>

        <button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
          className="btn-primary"
        >
          <Plus size={18} />
          Tambah Produk
        </button>
      </div>

      {message && (
        <p className="rounded-xl bg-gray-100 p-4 text-sm">
          {message}
        </p>
      )}

      {showForm && (
        <form
          key={editing?.id || "new"}
          onSubmit={handleSubmit}
          className="store-card grid gap-5 md:grid-cols-2"
        >
          <h3 className="section-title md:col-span-2">
            {editing ? "Edit Produk" : "Tambah Produk"}
          </h3>

          <label className="form-label">
            Nama produk

            <input
              name="name"
              required
              maxLength={180}
              defaultValue={editing?.name}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Merek

            <input
              name="brand"
              required
              defaultValue={editing?.brand}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Kategori

            <select
              name="category_id"
              required
              defaultValue={editing?.category_id}
              className="form-input"
            >
              {categories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="form-label">
            Harga (Rp)

            <input
              name="price"
              type="number"
              min={1}
              max={9999999999}
              required
              defaultValue={editing?.price}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Stok

            <input
              name="stock"
              type="number"
              min={0}
              required
              defaultValue={editing?.stock ?? 0}
              className="form-input"
            />
          </label>

          <label className="form-label">
            Diskon (%)

            <input
              name="discount"
              type="number"
              min={0}
              max={99}
              required
              defaultValue={
                editing?.discount_percent ?? 0
              }
              className="form-input"
            />
          </label>

          <label className="form-label md:col-span-2">
            Deskripsi produk

            <textarea
              name="description"
              required
              rows={5}
              defaultValue={editing?.description}
              className="form-input"
            />
          </label>

          <label className="form-label md:col-span-2">
            Upload gambar produk

            <input
              type="file"
              name="images"
              multiple
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="form-input"
            />

            <span className="mt-2 block text-xs text-gray-500">
              Maksimal 5 MB per gambar.
            </span>
          </label>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="active"
              defaultChecked={editing?.is_active ?? true}
              className="accent-green-600"
            />

            Produk aktif
          </label>

          <div className="flex flex-wrap justify-end gap-3 md:col-span-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => setShowForm(false)}
              className="btn-secondary"
            >
              Batal
            </button>

            <button
              disabled={saving}
              type="submit"
              className="btn-primary"
            >
              {saving ? "Menyimpan..." : "Simpan Produk"}
            </button>
          </div>
        </form>
      )}

      <input
        type="search"
        value={search}
        onChange={(event) =>
          setSearch(event.target.value)
        }
        placeholder="Cari produk..."
        className="form-input max-w-md"
      />

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="p-4">Produk</th>
              <th className="p-4">Kategori</th>
              <th className="p-4">Harga</th>
              <th className="p-4">Stok</th>
              <th className="p-4">Status</th>
              <th className="p-4">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {filteredProducts.map((product) => (
              <tr
                key={product.id}
                className="border-t border-gray-100"
              >
                <td className="p-4 font-medium">
                  {product.name}
                </td>

                <td className="p-4">
                  {product.categories?.name}
                </td>

                <td className="p-4">
                  {formatCurrency(product.sale_price)}
                </td>

                <td className="p-4">
                  {product.stock}
                </td>

                <td className="p-4">
                  {product.is_active
                    ? "Aktif"
                    : "Nonaktif"}
                </td>

                <td className="p-4">
                  <div className="flex gap-3">
                    <button
                      aria-label={`Edit ${product.name}`}
                      onClick={() => {
                        setEditing(product);
                        setShowForm(true);

                        window.scrollTo({
                          top: 0,
                          behavior: "smooth",
                        });
                      }}
                      className="rounded-lg bg-blue-50 p-2 text-blue-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      aria-label={`Hapus ${product.name}`}
                      onClick={() => handleDelete(product)}
                      className="rounded-lg bg-red-50 p-2 text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}