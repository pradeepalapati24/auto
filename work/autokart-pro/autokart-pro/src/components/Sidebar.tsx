"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, Boxes, Receipt, Users, Truck,
  ShoppingCart, BarChart3, AlertTriangle, Settings, LogOut, Wrench,
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Products", icon: Package },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
  { href: "/purchase", label: "Purchase", icon: ShoppingCart },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/low-stock", label: "Low Stock", icon: AlertTriangle },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col border-r border-border dark:border-border-dark
      bg-surface dark:bg-surface-dark-soft px-3 py-5">
      <div className="mb-6 flex items-center gap-2.5 px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">
          <Wrench size={18} />
        </div>
        <span className="font-semibold text-ink dark:text-white">AutoKart Pro</span>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                active
                  ? "bg-primary-50 text-primary-600 dark:bg-primary-700/20 dark:text-primary-400"
                  : "text-ink-muted hover:bg-surface-soft dark:hover:bg-white/5"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-muted
          hover:bg-danger-soft hover:text-danger transition-colors duration-150"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
