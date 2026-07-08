"use client";

import { Bell, Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ shopName, ownerName }: { shopName: string; ownerName: string }) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border dark:border-border-dark
      bg-surface/90 dark:bg-surface-dark-soft/90 backdrop-blur-md px-4 py-3 lg:px-6">
      <div className="hidden sm:block">
        <p className="text-sm font-semibold text-ink dark:text-white">{shopName}</p>
        <p className="text-xs text-ink-faint">{today}</p>
      </div>

      <div className="relative ml-0 sm:ml-4 flex-1 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          placeholder="Search products, customers, bills..."
          className="input-field pl-9"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border
          dark:border-border-dark text-ink-muted hover:bg-surface-soft dark:hover:bg-white/5 transition-colors duration-150">
          <Bell size={17} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-danger" />
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 dark:bg-primary-700/30
          text-sm font-semibold text-primary-600 dark:text-primary-400">
          {ownerName?.[0]?.toUpperCase() ?? "A"}
        </div>
      </div>
    </header>
  );
}
