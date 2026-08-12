"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function PaginationControls({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(target: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(target));
    router.push(`${pathname}?${params.toString()}`);
  }

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-hairline px-4 py-3 text-sm">
      <span className="text-ink-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => goTo(page - 1)}
          className="rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => goTo(page + 1)}
          className="rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-ink-secondary disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
