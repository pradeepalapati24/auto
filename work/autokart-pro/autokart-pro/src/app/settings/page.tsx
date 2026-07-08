export default function SettingsPage() {
  const sections = [
    ["Shop Details", "Name, address, phone, GST"],
    ["Billing", "Invoice prefix, taxes, defaults"],
    ["Users", "Roles and access"],
    ["Appearance", "Theme and layout"],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-ink dark:text-white">Settings</h1>
        <p className="text-sm text-ink-muted">Manage your shop and app preferences.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map(([title, description]) => (
          <div key={title} className="card p-5">
            <h2 className="font-semibold text-ink dark:text-white">{title}</h2>
            <p className="mt-1 text-sm text-ink-muted">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
