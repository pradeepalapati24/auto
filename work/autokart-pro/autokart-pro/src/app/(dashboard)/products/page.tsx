"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, Image as ImageIcon, Upload } from "lucide-react";

type Product = {
  _id: string;
  name: string;
  brand?: string;
  category: string;
  vehicleCompatibility?: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  quantity: number;
  minStock: number;
  isFavorite?: boolean;
  images?: string[];
};

type FormState = {
  name: string;
  brand: string;
  category: string;
  vehicleCompatibility: string;
  imageUrl: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  quantity: number;
  minStock: number;
  gstPercent: number;
};

const emptyForm: FormState = {
  name: "",
  brand: "",
  category: "",
  vehicleCompatibility: "",
  imageUrl: "",
  mrp: 0,
  sellingPrice: 0,
  purchasePrice: 0,
  quantity: 0,
  minStock: 5,
  gstPercent: 18,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  async function loadProducts(q = "") {
    setLoading(true);
    const res = await fetch(`/api/products${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    const data = await res.json();
    setProducts(data.products ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadProducts(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setForm({
      name: product.name,
      brand: product.brand ?? "",
      category: product.category,
      vehicleCompatibility: product.vehicleCompatibility ?? "",
      imageUrl: product.images?.[0] ?? "",
      mrp: product.mrp,
      sellingPrice: product.sellingPrice,
      purchasePrice: product.purchasePrice,
      quantity: product.quantity,
      minStock: product.minStock,
      gstPercent: 18,
    });
    setEditingId(product._id);
    setShowForm(true);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    const url = editingId ? `/api/products/${editingId}` : "/api/products";
    const method = editingId ? "PUT" : "POST";

    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        images: form.imageUrl ? [form.imageUrl] : [],
      }),
    });

    setShowForm(false);
    loadProducts(query);
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    loadProducts(query);
  }

  async function handleImageUpload(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => ({ ...current, imageUrl: String(reader.result ?? "") }));
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-ink dark:text-white">Products</h1>
          <p className="text-sm text-ink-muted">{products.length} products in your catalog</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          className="input-field pl-9"
          placeholder="Search by name, brand, SKU, vehicle..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="card h-56 animate-pulse bg-surface-soft dark:bg-white/5" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="card flex flex-col items-center gap-2 px-6 py-14 text-center">
          <p className="font-medium text-ink dark:text-white">No products yet</p>
          <p className="text-sm text-ink-muted">Add your first product to start building your catalog.</p>
          <button onClick={openAdd} className="btn-primary mt-2">
            <Plus size={16} /> Add Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => {
            const profit = product.sellingPrice - product.purchasePrice;
            const status =
              product.quantity === 0
                ? { label: "Out of Stock", cls: "bg-danger-soft text-danger" }
                : product.quantity <= product.minStock
                  ? { label: "Low Stock", cls: "bg-warning-soft text-warning" }
                  : { label: "In Stock", cls: "bg-success-soft text-success" };
            const image = product.images?.[0];

            return (
              <div
                key={product._id}
                className="card group relative overflow-hidden p-4 transition-shadow duration-200 hover:shadow-card"
              >
                <div className="mb-3 flex h-28 items-center justify-center overflow-hidden rounded-xl bg-surface-soft text-ink-faint dark:bg-white/5 text-xs">
                  {image ? (
                    <img src={image} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center gap-1">
                      <ImageIcon size={18} />
                      No Image
                    </div>
                  )}
                </div>
                <span className={`badge absolute right-3 top-3 ${status.cls}`}>{status.label}</span>

                <p className="truncate text-sm font-semibold text-ink dark:text-white">{product.name}</p>
                <p className="truncate text-xs text-ink-muted">
                  {product.brand} · {product.category}
                </p>
                {product.vehicleCompatibility && (
                  <p className="mt-0.5 truncate text-xs text-ink-faint">{product.vehicleCompatibility}</p>
                )}

                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-ink dark:text-white">
                    INR {product.sellingPrice}
                  </span>
                  {product.mrp > product.sellingPrice && (
                    <span className="text-xs text-ink-faint line-through">INR {product.mrp}</span>
                  )}
                </div>
                <p className="text-xs text-success">Profit INR {profit} / unit</p>
                <p className="text-xs text-ink-muted">Stock: {product.quantity}</p>

                <div className="mt-3 flex gap-2">
                  <button onClick={() => openEdit(product)} className="btn-secondary flex-1 !py-1.5 text-xs">
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    className="flex items-center justify-center rounded-xl border border-border px-2.5 text-danger transition-colors duration-150 hover:bg-danger-soft dark:border-border-dark"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 px-0 sm:items-center sm:px-4">
          <div className="card w-full max-h-[90vh] overflow-y-auto rounded-b-none p-5 sm:max-w-lg sm:rounded-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-ink dark:text-white">
                {editingId ? "Edit Product" : "Add Product"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-ink-faint hover:text-ink">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <input
                required
                placeholder="Product name"
                className="input-field"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Brand"
                  className="input-field"
                  value={form.brand}
                  onChange={(event) => setForm({ ...form, brand: event.target.value })}
                />
                <input
                  required
                  placeholder="Category"
                  className="input-field"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                />
              </div>
              <input
                placeholder="Vehicle compatibility (e.g. Honda Activa)"
                className="input-field"
                value={form.vehicleCompatibility}
                onChange={(event) => setForm({ ...form, vehicleCompatibility: event.target.value })}
              />
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-3 py-3 text-sm text-ink-muted dark:border-border-dark">
                <Upload size={16} />
                Upload picture from device
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => handleImageUpload(event.target.files?.[0] ?? null)}
                />
              </label>
              <input
                placeholder="Image URL or uploaded image data"
                className="input-field"
                value={form.imageUrl}
                onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
              />
              {form.imageUrl && (
                <img src={form.imageUrl} alt="Preview" className="h-40 w-full rounded-xl object-cover" />
              )}
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  placeholder="MRP"
                  className="input-field"
                  value={form.mrp || ""}
                  onChange={(event) => setForm({ ...form, mrp: Number(event.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Selling INR"
                  className="input-field"
                  value={form.sellingPrice || ""}
                  onChange={(event) => setForm({ ...form, sellingPrice: Number(event.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Cost INR"
                  className="input-field"
                  value={form.purchasePrice || ""}
                  onChange={(event) => setForm({ ...form, purchasePrice: Number(event.target.value) })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Quantity"
                  className="input-field"
                  value={form.quantity || ""}
                  onChange={(event) => setForm({ ...form, quantity: Number(event.target.value) })}
                />
                <input
                  type="number"
                  placeholder="Min stock alert"
                  className="input-field"
                  value={form.minStock || ""}
                  onChange={(event) => setForm({ ...form, minStock: Number(event.target.value) })}
                />
              </div>
              <button type="submit" className="btn-primary w-full">
                {editingId ? "Save Changes" : "Add Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
