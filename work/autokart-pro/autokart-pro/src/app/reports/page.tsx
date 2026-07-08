"use client";

import { useEffect, useMemo, useState } from "react";

type Bill = { invoiceNumber: string; grandTotal: number; createdAt: string };
type Product = { name: string; quantity: number; minStock: number };

export default function ReportsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  async function loadData() {
    const [billRes, prodRes] = await Promise.all([fetch("/api/billing"), fetch("/api/products")]);
    const [billData, prodData] = await Promise.all([billRes.json(), prodRes.json()]);
    setBills(billData.bills ?? []);
    setProducts(prodData.products ?? []);
  }

  useEffect(() => { loadData(); }, []);

  const totalSales = useMemo(() => bills.reduce((sum, bill) => sum + bill.grandTotal, 0), [bills]);
  const lowStock = useMemo(() => products.filter((product) => product.quantity <= product.minStock), [products]);
  const bestSelling = useMemo(() => [...products].sort((a, b) => b.quantity - a.quantity).slice(0, 5), [products]);
  const stats = [
    { label: "Bills", value: String(bills.length) },
    { label: "Sales", value: `₹${totalSales.toFixed(0)}` },
    { label: "Low Stock", value: String(lowStock.length) },
    { label: "Average Bill", value: bills.length ? `₹${Math.round(totalSales / bills.length)}` : "₹0" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink dark:text-white">Reports</h1>
          <p className="text-sm text-ink-muted">Live overview of sales, inventory, and restock risk.</p>
        </div>
        <button className="btn-secondary" onClick={loadData}>Refresh</button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-4">
            <p className="text-xs text-ink-muted">{stat.label}</p>
            <p className="mt-1 text-lg font-semibold text-ink dark:text-white">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="border-b border-border px-5 py-4 dark:border-border-dark">
            <h2 className="font-semibold text-ink dark:text-white">Recent Bills</h2>
          </div>
          <div className="divide-y divide-border dark:divide-border-dark">
            {bills.length === 0 ? (
              <div className="px-5 py-8 text-sm text-ink-muted">No bills yet.</div>
            ) : bills.map((bill) => (
              <div key={bill.invoiceNumber} className="flex items-center justify-between px-5 py-4 text-sm">
                <div>
                  <p className="font-medium text-ink dark:text-white">{bill.invoiceNumber}</p>
                  <p className="text-ink-muted">{new Date(bill.createdAt).toLocaleString()}</p>
                </div>
                <p className="font-semibold text-ink dark:text-white">₹{bill.grandTotal.toFixed(0)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-border px-5 py-4 dark:border-border-dark">
            <h2 className="font-semibold text-ink dark:text-white">Top Stocked Items</h2>
          </div>
          <div className="divide-y divide-border dark:divide-border-dark">
            {bestSelling.length === 0 ? (
              <div className="px-5 py-8 text-sm text-ink-muted">No products yet.</div>
            ) : bestSelling.map((product) => (
              <div key={product.name} className="px-5 py-4 text-sm">
                <p className="font-medium text-ink dark:text-white">{product.name}</p>
                <p className="text-ink-muted">Stock {product.quantity}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
