export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full rounded-xl bg-surface border border-border p-8 text-center shadow-sm">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary text-white font-bold text-lg mb-4">
          TO
        </div>
        <h1 className="text-2xl font-semibold text-foreground">TravelOps</h1>
        <p className="mt-2 text-sm text-muted">
          Enterprise Travel Agency CRM &amp; Visa Operations Platform
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
          Phase 0 Setup Complete
        </div>
      </div>
    </main>
  );
}
