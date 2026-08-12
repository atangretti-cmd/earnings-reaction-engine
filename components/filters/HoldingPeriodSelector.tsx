"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { HoldingPeriod } from "@/types/earnings";
import { HOLDING_PERIOD_LABELS } from "@/types/earnings";

const PERIODS: HoldingPeriod[] = ["1d", "5d", "20d", "60d"];

export function HoldingPeriodSelector({ current }: { current: HoldingPeriod }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function select(period: HoldingPeriod) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", period);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="inline-flex rounded-md border border-hairline bg-surface p-1">
      {PERIODS.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => select(p)}
          className={`rounded px-3 py-1.5 text-xs font-medium transition-colors ${
            current === p ? "bg-series-1 text-white" : "text-ink-secondary hover:text-ink-primary"
          }`}
        >
          {HOLDING_PERIOD_LABELS[p]}
        </button>
      ))}
    </div>
  );
}
