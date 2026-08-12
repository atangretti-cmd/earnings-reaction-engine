import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-page px-4 text-center">
      <div className="text-sm font-semibold uppercase tracking-wide text-ink-muted">404</div>
      <h1 className="mt-2 text-2xl font-semibold text-ink-primary">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">
        We couldn&apos;t find what you were looking for — the ticker, page, or resource may not exist in
        this dataset.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 rounded-md bg-series-1 px-4 py-2 text-sm font-semibold text-white hover:bg-series-1/90"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
