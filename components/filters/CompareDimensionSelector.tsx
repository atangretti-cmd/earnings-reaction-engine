"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { COMPARE_DIMENSIONS, type CompareDimension } from "@/lib/eventStudyDimensions";

export function CompareDimensionSelector({ current }: { current: CompareDimension }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function select(dimension: CompareDimension) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("compareBy", dimension);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">Compare Groups</span>
      <select
        value={current}
        onChange={(e) => select(e.target.value as CompareDimension)}
        className="rounded-md border border-hairline bg-surface-raised px-2.5 py-1.5 text-sm text-ink-primary focus:border-series-1 focus:outline-none"
      >
        {Object.entries(COMPARE_DIMENSIONS).map(([key, cfg]) => (
          <option key={key} value={key}>
            {cfg.label}
          </option>
        ))}
      </select>
    </label>
  );
}
