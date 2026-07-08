export default function InventoryPage() {
  const cards = [
    ["Total Stock", "1,284"],
    ["Low Stock Items", "3"],
    ["Out of Stock", "1"],
    ["Inventory Value", "₹1,43,000"],
  ];

  const rows = [
    ["Premium Engine Oil", "8", "In Stock"],
    ["LED Headlamp Kit", "4", "Low Stock"],
    ["Brake Pads", "0", "Out of Stock"],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink dark:text-white">Inventory</h1>
        <p className="text-sm text-ink-muted">See stock health at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-ink-muted">{label}</p>
            <p className="mt-1 text-lg font-semibold text-ink dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4 dark:border-border-dark">
          <h2 className="font-semibold text-ink dark:text-white">Stock Snapshot</h2>
        </div>
        <div className="divide-y divide-border dark:divide-border-dark">
          {rows.map(([name, qty, status]) => (
            <div key={name} className="flex items-center justify-between px-5 py-4 text-sm">
              <span className="text-ink dark:text-white">{name}</span>
              <span className="text-ink-muted">Qty {qty}</span>
              <span className="text-ink-muted">{status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
