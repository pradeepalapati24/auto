export default function CustomersPage() {
  const customers = [
    { name: "Ravi Sharma", phone: "+91 98765 43210", pending: "₹1,200", reward: "42 pts" },
    { name: "Ayesha Khan", phone: "+91 91234 56780", pending: "₹0", reward: "18 pts" },
    { name: "Mohit Verma", phone: "+91 99887 77665", pending: "₹540", reward: "25 pts" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink dark:text-white">Customers</h1>
        <p className="text-sm text-ink-muted">Track balances, reward points, and repeat buyers.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          ["Total Customers", "24"],
          ["Pending Balance", "₹1,740"],
          ["Repeat Buyers", "12"],
          ["Rewards Issued", "585 pts"],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-xs text-ink-muted">{label}</p>
            <p className="mt-1 text-lg font-semibold text-ink dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-border px-5 py-4 dark:border-border-dark">
          <h2 className="font-semibold text-ink dark:text-white">Customer List</h2>
        </div>
        <div className="divide-y divide-border dark:divide-border-dark">
          {customers.map((customer) => (
            <div key={customer.phone} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-ink dark:text-white">{customer.name}</p>
                <p className="text-sm text-ink-muted">{customer.phone}</p>
              </div>
              <div className="flex gap-3 text-sm text-ink-muted">
                <span>Pending {customer.pending}</span>
                <span>Rewards {customer.reward}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
