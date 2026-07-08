"use client";

import { useEffect, useMemo, useState } from "react";

type Supplier = { _id: string; name: string };
type Product = { _id: string; name: string; sellingPrice: number; purchasePrice: number; quantity: number; gstPercent: number };
type Purchase = { _id: string; invoiceNumber: string; supplierName: string; totalAmount: number; createdAt: string };
type Line = { productId: string; quantity: number; price: number };

export default function PurchasePage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [supplierName, setSupplierName] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [line, setLine] = useState<Line>({ productId: "", quantity: 1, price: 0 });
  const [cart, setCart] = useState<Line[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "card" | "credit">("cash");
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const [supRes, prodRes, purRes] = await Promise.all([fetch("/api/suppliers"), fetch("/api/products"), fetch("/api/purchases")]);
    const [supData, prodData, purData] = await Promise.all([supRes.json(), prodRes.json(), purRes.json()]);
    setSuppliers(supData.suppliers ?? []);
    setProducts(prodData.products ?? []);
    setPurchases(purData.purchases ?? []);
  }

  useEffect(() => { loadData(); }, []);

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.quantity * item.price, 0), [cart]);
  const gstAmount = useMemo(() => cart.reduce((sum, item) => {
    const product = products.find((p) => p._id === item.productId);
    return sum + (item.quantity * item.price * (product?.gstPercent ?? 18)) / 100;
  }, 0), [cart, products]);
  const total = subtotal + gstAmount;

  function addLine() {
    if (!line.productId) return;
    setCart((current) => [...current, line]);
    const product = products.find((p) => p._id === line.productId);
    setLine({ productId: "", quantity: 1, price: product?.purchasePrice ?? 0 });
  }

  function removeLine(index: number) {
    setCart((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function savePurchase() {
    if (!supplierName.trim() || cart.length === 0) return;
    setSaving(true);
    await fetch("/api/purchases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ supplierId, supplierName, items: cart, paymentMethod }) });
    setCart([]);
    setSupplierName("");
    setSupplierId("");
    await loadData();
    setSaving(false);
  }

  async function deletePurchase(id: string) {
    if (!confirm("Delete this purchase record?")) return;
    await fetch(`/api/purchases/${id}`, { method: "DELETE" });
    await loadData();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-semibold text-ink dark:text-white">Purchase</h1>
          <p className="text-sm text-ink-muted">Receive stock and update inventory in one place.</p>
        </div>

        <div className="card space-y-3 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className="input-field" placeholder="Supplier name" value={supplierName} onChange={(e) => setSupplierName(e.target.value)} />
            <select className="input-field" value={supplierId} onChange={(e) => {
              setSupplierId(e.target.value);
              setSupplierName(suppliers.find((s) => s._id === e.target.value)?.name ?? supplierName);
            }}>
              <option value="">Choose supplier</option>
              {suppliers.map((supplier) => <option key={supplier._id} value={supplier._id}>{supplier.name}</option>)}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_110px_140px_auto]">
            <select className="input-field" value={line.productId} onChange={(e) => {
              const product = products.find((p) => p._id === e.target.value);
              setLine({ ...line, productId: e.target.value, price: product?.purchasePrice ?? 0 });
            }}>
              <option value="">Select product</option>
              {products.map((product) => <option key={product._id} value={product._id}>{product.name}</option>)}
            </select>
            <input type="number" className="input-field" placeholder="Qty" value={line.quantity || ""} onChange={(e) => setLine({ ...line, quantity: Number(e.target.value) })} />
            <input type="number" className="input-field" placeholder="Purchase price" value={line.price || ""} onChange={(e) => setLine({ ...line, price: Number(e.target.value) })} />
            <button type="button" className="btn-secondary" onClick={addLine}>Add</button>
          </div>

          <div className="space-y-2">
            {cart.length === 0 ? <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-ink-muted dark:border-border-dark">No items added yet.</div> : cart.map((item, index) => {
              const product = products.find((p) => p._id === item.productId);
              return (
                <div key={`${item.productId}-${index}`} className="flex items-center justify-between rounded-xl bg-surface-soft px-3 py-2 dark:bg-white/5">
                  <div>
                    <p className="text-sm font-medium text-ink dark:text-white">{product?.name ?? "Product"}</p>
                    <p className="text-xs text-ink-muted">Qty {item.quantity} · ₹{item.price}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-semibold text-ink dark:text-white">₹{(item.quantity * item.price).toFixed(0)}</p>
                    <button className="text-xs text-danger" onClick={() => removeLine(index)}>Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="card space-y-3 p-5">
          <h2 className="font-semibold text-ink dark:text-white">Summary</h2>
          <div className="text-sm text-ink-muted">
            <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span></div>
            <div className="flex justify-between"><span>GST</span><span>₹{gstAmount.toFixed(0)}</span></div>
            <div className="flex justify-between font-semibold text-ink dark:text-white"><span>Total</span><span>₹{total.toFixed(0)}</span></div>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(["cash", "upi", "card", "credit"] as const).map((method) => (
              <button key={method} type="button" onClick={() => setPaymentMethod(method)} className={`rounded-xl border py-2 text-xs capitalize ${paymentMethod === method ? "border-primary-500 bg-primary-50 text-primary-600" : "border-border text-ink-muted"}`}>
                {method}
              </button>
            ))}
          </div>
          <button className="btn-primary w-full" onClick={savePurchase} disabled={saving || cart.length === 0 || !supplierName.trim()}>
            {saving ? "Saving..." : "Save Purchase"}
          </button>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-border px-5 py-4 dark:border-border-dark">
            <h2 className="font-semibold text-ink dark:text-white">Recent Purchases</h2>
          </div>
          <div className="divide-y divide-border dark:divide-border-dark">
            {purchases.length === 0 ? (
              <div className="px-5 py-8 text-sm text-ink-muted">No purchases yet.</div>
            ) : purchases.map((purchase) => (
              <div key={purchase._id} className="flex items-center justify-between px-5 py-4 text-sm">
                <div>
                  <p className="font-medium text-ink dark:text-white">{purchase.invoiceNumber}</p>
                  <p className="text-ink-muted">{purchase.supplierName}</p>
                  <p className="text-ink-muted">₹{purchase.totalAmount.toFixed(0)}</p>
                </div>
                <button className="text-xs text-danger" onClick={() => deletePurchase(purchase._id)}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
