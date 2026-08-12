import type { GuidanceStatus } from "@/types/earnings";
import { ACTIVE_DATA_SOURCE } from "@/lib/dataSource";

const GUIDANCE_STYLES: Record<GuidanceStatus, string> = {
  RAISED: "bg-status-good/15 text-status-good ring-1 ring-status-good/30",
  MAINTAINED: "bg-series-1/15 text-series-1 ring-1 ring-series-1/30",
  LOWERED: "bg-status-critical/15 text-status-critical ring-1 ring-status-critical/30",
  MIXED: "bg-status-warning/15 text-status-warning ring-1 ring-status-warning/30",
  NONE: "bg-ink-muted/15 text-ink-muted ring-1 ring-ink-muted/30",
};

const GUIDANCE_LABELS: Record<GuidanceStatus, string> = {
  RAISED: "Raised",
  MAINTAINED: "Maintained",
  LOWERED: "Lowered",
  MIXED: "Mixed",
  NONE: "None",
};

export function GuidanceBadge({ status }: { status: GuidanceStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${GUIDANCE_STYLES[status]}`}
    >
      {GUIDANCE_LABELS[status]}
    </span>
  );
}

export function DemoDataBadge() {
  const isDemo = ACTIVE_DATA_SOURCE === "demo";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
        isDemo
          ? "bg-status-warning/15 text-status-warning ring-status-warning/30"
          : "bg-status-good/15 text-status-good ring-status-good/30"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${isDemo ? "bg-status-warning" : "bg-status-good"}`} />
      {isDemo ? "DEMO DATA" : "PRODUCTION DATA"}
    </span>
  );
}

export function SmallSampleWarning({ n, threshold = 10 }: { n: number; threshold?: number }) {
  if (n >= threshold) return null;
  return (
    <div className="flex items-start gap-2 rounded-md border border-status-warning/30 bg-status-warning/10 px-3 py-2 text-xs text-status-warning">
      <span aria-hidden>⚠</span>
      <span>
        Small sample (n = {n}). With fewer than {threshold} events, averages and win rates are highly
        sensitive to individual outliers — treat this result as directional only, not statistically
        reliable.
      </span>
    </div>
  );
}
