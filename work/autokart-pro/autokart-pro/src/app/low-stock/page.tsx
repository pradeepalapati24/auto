"use client";

import { useEffect, useMemo, useState } from "react";

type Product = { _id: string; name: string; quantity: number; minStock: number };

export default function LowStockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [adjustProductId, setAdjustProductId] = useState("");
  const [adjustQty, setAdjustQty] = useState(1);
  const [reason, setReason] = useState("Manual stock correction");
  const [saving, setSaving] = useState(false);

  async function loadProducts() {
    const res = await fetch("/api/products?lowStock=true");
    const data = await res.json();
    setProducts(data.products ?? []);
  }

  useEffect(() => { loadProducts(); }, []);

  const selected = useMemo(() => products.find((product) => product._id === adjustProductId), [products, adjustProductId]);

  async function saveAdjustment() {
    if (!adjustProductId) return;
    setSaving(true);
    const res = await fetch(`/api/products/${adjustProductId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: (selected?.quantity ?? 0) + adjustQty, notes: reason }),
    });
    if (res.ok) await loadProducts();
    setSaving(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink dark:text-white">Low Stock</h1>
          <p className="text-sm text-ink-muted">These products need restocking or correction.</p>
        </div>
        <button className="btn-secondary" onClick={loadProducts}>Refresh</button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <div className="border-b border-border px-5 py-4 dark:border-border-dark">
            <h2 className="font-semibold text-ink dark:text-white">Low Stock List</h2>
          </div>
          <div className="divide-y divide-border dark:divide-border-dark">
            {products.length === 0 ? (
              <div className="px-5 py-8 text-sm text-ink-muted">No low stock items.</div>
            ) : products.map((product) => (
              <button key={product._id} type="button" onClick={() => setAdjustProductId(product._id)} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-surface-soft dark:hover:bg-white/5">
                <div>
                  <p className="font-medium text-ink dark:text-white">{product.name}</p>
                  <p className="text-sm text-ink-muted">Min {product.minStock}</p>
                </div>
                <span className="badge bg-warning text-white">Qty {product.quantity}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card space-y-3 p-5">
          <h2 className="font-semibold text-ink dark:text-white">Stock Adjustment</h2>
          <select className="input-field" value={adjustProductId} onChange={(e) => setAdjustProductId(e.target.value)}>
            <option value="">Select product</option>
            {products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}
          </select>
          <input type="number" className="input-field" value={adjustQty} onChange={(e) => setAdjustQty(Number(e.target.value))} placeholder="Quantity to add" />
          <textarea className="input-field min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="btn-primary w-full" onClick={saveAdjustment} disabled={!adjustProductId || saving}>
            {saving ? "Updating..." : "Update Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}
