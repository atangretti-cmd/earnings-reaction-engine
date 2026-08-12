import Link from "next/link";

export default function AppSectionNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-hairline bg-surface px-6 py-20 text-center">
      <div className="text-sm font-semibold uppercase tracking-wide text-ink-muted">404</div>
      <h1 className="text-xl font-semibold text-ink-primary">Not found</h1>
      <p className="max-w-md text-sm text-ink-secondary">
        We couldn&apos;t find that ticker or page in the current dataset.
      </p>
      <Link href="/dashboard" className="mt-2 rounded-md bg-series-1 px-4 py-2 text-sm font-semibold text-white hover:bg-series-1/90">
        Back to Dashboard
      </Link>
    </div>
  );
}
