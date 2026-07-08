"use client";

import { useEffect, useState } from "react";
import { Search, Plus, Minus, Trash2, Receipt as ReceiptIcon } from "lucide-react";

type Product = {
  _id: string; name: string; sellingPrice: number; gstPercent: number; quantity: number;
};

type CartLine = { product: Product; quantity: number };

export default function BillingPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "card" | "credit">("cash");
  const [submitting, setSubmitting] = useState(false);
  const [successInvoice, setSuccessInvoice] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      const res = await fetch(`/api/products?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults((data.products ?? []).slice(0, 6));
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  function addToCart(product: Product) {
    setCart((c) => {
      const existing = c.find((l) => l.product._id === product._id);
      if (existing) {
        return c.map((l) =>
          l.product._id === product._id ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [...c, { product, quantity: 1 }];
    });
    setQuery("");
    setResults([]);
  }

  function updateQty(id: string, delta: number) {
    setCart((c) =>
      c
        .map((l) => (l.product._id === id ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0)
    );
  }

  function removeLine(id: string) {
    setCart((c) => c.filter((l) => l.product._id !== id));
  }

  const subtotal = cart.reduce((sum, l) => sum + l.product.sellingPrice * l.quantity, 0);
  const gstAmount = cart.reduce(
    (sum, l) => sum + (l.product.sellingPrice * l.quantity * l.product.gstPercent) / 100,
    0
  );
  const grandTotal = Math.max(subtotal + gstAmount - discount, 0);

  async function handleCheckout() {
    if (!customerName.trim() || cart.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          vehicleNumber,
          items: cart.map((l) => ({ productId: l.product._id, quantity: l.quantity })),
          discount,
          paymentMethod,
          amountPaid: grandTotal,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create the bill");
        return;
      }
      setSuccessInvoice(data.bill.invoiceNumber);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setVehicleNumber("");
      setDiscount(0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-ink dark:text-white">Billing</h1>
          <p className="text-sm text-ink-muted">Search products to add them to the cart.</p>
        </div>

        <div className="relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            autoFocus
            className="input-field pl-10 py-3 text-base"
            placeholder="Scan barcode or search by name, SKU, brand..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {results.length > 0 && (
            <div className="card absolute z-20 mt-2 w-full overflow-hidden p-1.5">
              {results.map((p) => (
                <button
                  key={p._id}
                  onClick={() => addToCart(p)}
                  disabled={p.quantity === 0}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm
                    hover:bg-surface-soft dark:hover:bg-white/5 disabled:opacity-40 transition-colors duration-150"
                >
                  <span className="font-medium text-ink dark:text-white">{p.name}</span>
                  <span className="text-ink-muted">₹{p.sellingPrice} · {p.quantity} in stock</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card divide-y divide-border dark:divide-border-dark">
          {cart.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-ink-muted">Cart is empty — search above to add products.</p>
          ) : (
            cart.map((l) => (
              <div key={l.product._id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-ink dark:text-white">{l.product.name}</p>
                  <p className="text-xs text-ink-muted">₹{l.product.sellingPrice} each</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button onClick={() => updateQty(l.product._id, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-border dark:border-border-dark">
                    <Minus size={13} />
                  </button>
                  <span className="w-6 text-center text-sm font-medium">{l.quantity}</span>
                  <button onClick={() => updateQty(l.product._id, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg border border-border dark:border-border-dark">
                    <Plus size={13} />
                  </button>
                </div>
                <p className="w-20 text-right text-sm font-semibold">
                  ₹{(l.product.sellingPrice * l.quantity).toFixed(0)}
                </p>
                <button onClick={() => removeLine(l.product._id)} className="text-ink-faint hover:text-danger">
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card h-fit space-y-4 p-5">
        <h2 className="font-semibold text-ink dark:text-white">Customer & Payment</h2>

        <input className="input-field" placeholder="Customer name *"
          value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
        <input className="input-field" placeholder="Phone number"
          value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
        <input className="input-field" placeholder="Vehicle number"
          value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} />

        <div className="space-y-1.5 border-t border-border dark:border-border-dark pt-3.5 text-sm">
          <div className="flex justify-between text-ink-muted">
            <span>Subtotal</span><span>₹{subtotal.toFixed(0)}</span>
          </div>
          <div className="flex justify-between text-ink-muted">
            <span>GST</span><span>₹{gstAmount.toFixed(0)}</span>
          </div>
          <div className="flex items-center justify-between text-ink-muted">
            <span>Discount</span>
            <input type="number" className="w-20 rounded-lg border border-border dark:border-border-dark
              bg-transparent px-2 py-1 text-right text-sm outline-none"
              value={discount || ""} onChange={(e) => setDiscount(Number(e.target.value))} />
          </div>
          <div className="flex justify-between pt-1.5 text-base font-semibold text-ink dark:text-white">
            <span>Grand Total</span><span>₹{grandTotal.toFixed(0)}</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {(["cash", "upi", "card", "credit"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setPaymentMethod(m)}
              className={`rounded-xl border py-2 text-xs font-medium capitalize transition-colors duration-150 ${
                paymentMethod === m
                  ? "border-primary-500 bg-primary-50 text-primary-600 dark:bg-primary-700/20"
                  : "border-border dark:border-border-dark text-ink-muted"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
        {successInvoice && (
          <p className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
            Bill {successInvoice} created successfully.
          </p>
        )}

        <button
          onClick={handleCheckout}
          disabled={submitting || cart.length === 0 || !customerName.trim()}
          className="btn-primary w-full"
        >
          <ReceiptIcon size={16} />
          {submitting ? "Processing..." : `Create Bill · ₹${grandTotal.toFixed(0)}`}
        </button>
      </div>
    </div>
  );
}
