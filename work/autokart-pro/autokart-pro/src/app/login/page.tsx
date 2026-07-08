"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Wrench, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
    rememberMe: true,
    shopName: "",
    ownerName: "",
    phone: "",
  });

  function update(field: string, value: string | boolean) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-soft dark:bg-surface-dark px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500 text-white shadow-soft">
            <Wrench size={22} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-ink dark:text-white">AutoKart Pro</h1>
            <p className="text-sm text-ink-muted">Shop management, done right.</p>
          </div>
        </div>

        <div className="card p-6">
          <div className="mb-5 flex rounded-xl bg-surface-soft dark:bg-white/5 p-1 text-sm">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg py-2 font-medium transition-colors duration-150 ${
                  mode === m
                    ? "bg-surface dark:bg-surface-dark-soft shadow-soft text-ink dark:text-white"
                    : "text-ink-muted"
                }`}
              >
                {m === "login" ? "Sign In" : "Create Shop"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "signup" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-muted">Shop Name</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Sharma Auto Accessories"
                    value={form.shopName}
                    onChange={(e) => update("shopName", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-muted">Owner Name</label>
                  <input
                    required
                    className="input-field"
                    placeholder="Your full name"
                    value={form.ownerName}
                    onChange={(e) => update("ownerName", e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-ink-muted">Phone</label>
                  <input
                    className="input-field"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@shop.com"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-muted">Password</label>
              <input
                type="password"
                required
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
              />
            </div>

            {mode === "login" && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-ink-muted">
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) => update("rememberMe", e.target.checked)}
                    className="rounded border-border"
                  />
                  Remember me
                </label>
                <button type="button" className="text-primary-500 hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading && <Loader2 size={16} className="animate-spin" />}
              {mode === "login" ? "Sign In" : "Create Shop Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
