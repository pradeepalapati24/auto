"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Search, Boxes, Receipt, User } from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/search", label: "Search", icon: Search },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/settings", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex lg:hidden items-center justify-around
      border-t border-border dark:border-border-dark bg-surface/95 dark:bg-surface-dark-soft/95
      backdrop-blur-md px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors duration-150 ${
              active ? "text-primary-500" : "text-ink-faint"
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
