"use client";

import { useEffect } from "react";

export default function AppSectionError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] Unhandled page error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-hairline bg-surface px-6 py-16 text-center">
      <div className="text-sm font-semibold uppercase tracking-wide text-status-critical">
        Something went wrong
      </div>
      <p className="max-w-md text-sm text-ink-secondary">
        This page hit an unexpected error while loading data. This has been logged — try again, or head
        back to the dashboard.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-2 rounded-md bg-series-1 px-4 py-2 text-sm font-semibold text-white hover:bg-series-1/90"
      >
        Try again
      </button>
    </div>
  );
}
