"use client";

import { useEffect, useState } from "react";

type Supplier = { _id: string; name: string; phone?: string; email?: string; address?: string; gstNumber?: string; notes?: string };
type FormState = { name: string; phone: string; email: string; address: string; gstNumber: string; notes: string };

const emptyForm: FormState = { name: "", phone: "", email: "", address: "", gstNumber: "", notes: "" };

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function loadSuppliers() {
    const res = await fetch("/api/suppliers");
    const data = await res.json();
    setSuppliers(data.suppliers ?? []);
  }

  useEffect(() => { loadSuppliers(); }, []);

  function startEdit(supplier: Supplier) {
    setEditingId(supplier._id);
    setForm({
      name: supplier.name,
      phone: supplier.phone ?? "",
      email: supplier.email ?? "",
      address: supplier.address ?? "",
      gstNumber: supplier.gstNumber ?? "",
      notes: supplier.notes ?? "",
    });
  }

  function clearForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function saveSupplier(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const url = editingId ? `/api/suppliers/${editingId}` : "/api/suppliers";
    const method = editingId ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    clearForm();
    await loadSuppliers();
    setBusy(false);
  }

  async function removeSupplier(id: string) {
    if (!confirm("Delete this supplier?")) return;
    await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
    await loadSuppliers();
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink dark:text-white">Suppliers</h1>
        <p className="text-sm text-ink-muted">Add supplier records and use them in purchases.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <form onSubmit={saveSupplier} className="card space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink dark:text-white">{editingId ? "Edit Supplier" : "Add Supplier"}</h2>
            {editingId && <button type="button" className="text-sm text-primary-600" onClick={clearForm}>Cancel</button>}
          </div>
          <input className="input-field" placeholder="Supplier name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input-field" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input className="input-field" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input-field" placeholder="GST number" value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
          <textarea className="input-field min-h-28" placeholder="Address / notes" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <textarea className="input-field min-h-24" placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Saving..." : editingId ? "Update Supplier" : "Save Supplier"}</button>
        </form>

        <div className="card overflow-hidden">
          <div className="border-b border-border px-5 py-4 dark:border-border-dark">
            <h2 className="font-semibold text-ink dark:text-white">Supplier List</h2>
          </div>
          <div className="divide-y divide-border dark:divide-border-dark">
            {suppliers.length === 0 ? (
              <div className="px-5 py-8 text-sm text-ink-muted">No suppliers yet.</div>
            ) : suppliers.map((supplier) => (
              <div key={supplier._id} className="flex items-start justify-between gap-3 px-5 py-4">
                <div>
                  <p className="font-medium text-ink dark:text-white">{supplier.name}</p>
                  <p className="text-sm text-ink-muted">{supplier.phone || "No phone"} · {supplier.email || "No email"}</p>
                  <p className="text-sm text-ink-muted">{supplier.address || supplier.notes || "No address"}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary !py-1.5 text-xs" onClick={() => startEdit(supplier)}>Edit</button>
                  <button className="rounded-xl border border-border px-3 text-sm text-danger hover:bg-danger-soft dark:border-border-dark" onClick={() => removeSupplier(supplier._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
