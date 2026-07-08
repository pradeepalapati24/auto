"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TrendingUp, TrendingDown, Package, Users, Wallet, Boxes,
  AlertTriangle, XCircle, Plus, Receipt, ShoppingCart, BarChart3,
} from "lucide-react";

type Stats = {
  todaySales: number;
  todayProfit: number;
  monthSales: number;
  monthProfit: number;
  productCount: number;
  customerCount: number;
  pendingPayments: number;
  inventoryValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStockProducts: { _id: string; name: string; quantity: number; minStock: number }[];
};

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(() => {});
  }, []);

  const cards = stats
    ? [
        { label: "Today's Sales", value: formatINR(stats.todaySales), icon: TrendingUp, tone: "primary" },
        { label: "Today's Profit", value: formatINR(stats.todayProfit), icon: TrendingUp, tone: "success" },
        { label: "Monthly Sales", value: formatINR(stats.monthSales), icon: BarChart3, tone: "primary" },
        { label: "Monthly Profit", value: formatINR(stats.monthProfit), icon: TrendingUp, tone: "success" },
        { label: "Products", value: stats.productCount, icon: Package, tone: "primary" },
        { label: "Customers", value: stats.customerCount, icon: Users, tone: "primary" },
        { label: "Pending Payments", value: formatINR(stats.pendingPayments), icon: Wallet, tone: "warning" },
        { label: "Inventory Value", value: formatINR(stats.inventoryValue), icon: Boxes, tone: "primary" },
        { label: "Low Stock", value: stats.lowStockCount, icon: AlertTriangle, tone: "warning" },
        { label: "Out Of Stock", value: stats.outOfStockCount, icon: XCircle, tone: "danger" },
      ]
    : [];

  const toneClasses: Record<string, string> = {
    primary: "bg-primary-50 text-primary-600 dark:bg-primary-700/20 dark:text-primary-400",
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-ink dark:text-white">Dashboard</h1>
        <p className="text-sm text-ink-muted">Here's how your shop is doing today.</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Add Product", icon: Plus, href: "/products" },
          { label: "Create Bill", icon: Receipt, href: "/billing" },
          { label: "Purchase Stock", icon: ShoppingCart, href: "/purchase" },
          { label: "View Reports", icon: BarChart3, href: "/reports" },
        ].map(({ label, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="card flex items-center gap-3 px-4 py-3.5 hover:shadow-card transition-shadow duration-200"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-50 text-primary-600
              dark:bg-primary-700/20 dark:text-primary-400">
              <Icon size={17} />
            </div>
            <span className="text-sm font-medium text-ink dark:text-white">{label}</span>
          </Link>
        ))}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {!stats
          ? Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="card h-24 animate-pulse bg-surface-soft dark:bg-white/5" />
            ))
          : cards.map(({ label, value, icon: Icon, tone }) => (
              <div key={label} className="card p-4">
                <div className={`mb-3 flex h-8 w-8 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
                  <Icon size={16} />
                </div>
                <p className="text-lg font-semibold text-ink dark:text-white">{value}</p>
                <p className="text-xs text-ink-muted">{label}</p>
              </div>
            ))}
      </div>

      {/* Low stock alert */}
      {stats && stats.lowStockProducts?.length > 0 && (
        <div className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle size={17} className="text-warning" />
            <h2 className="text-sm font-semibold text-ink dark:text-white">Low Stock Alert</h2>
          </div>
          <div className="space-y-2">
            {stats.lowStockProducts.map((p) => (
              <div key={p._id} className="flex items-center justify-between rounded-xl bg-warning-soft px-3.5 py-2.5">
                <span className="text-sm font-medium text-ink dark:text-white">{p.name}</span>
                <span className="badge bg-warning text-white">{p.quantity} left</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
