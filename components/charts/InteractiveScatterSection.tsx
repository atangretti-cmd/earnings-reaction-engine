"use client";

import { useState } from "react";
import type { EarningsEventRecord } from "@/types/earnings";
import { EventScatterChart, type GroupBy } from "./EventScatterChart";
import { Card, CardHeader } from "@/components/ui/Card";

const X_OPTIONS = [
  { value: "epsSurprisePercent", label: "EPS Surprise %" },
  { value: "revenueSurprisePercent", label: "Revenue Surprise %" },
] as const;

const Y_OPTIONS = [
  { value: "nextDayReturn", label: "Next-Day Return" },
  { value: "twentyDayReturn", label: "20-Day Return" },
] as const;

const GROUP_OPTIONS: { value: GroupBy; label: string }[] = [
  { value: "none", label: "None" },
  { value: "sector", label: "Sector" },
  { value: "guidanceStatus", label: "Guidance" },
  { value: "marketCapCategory", label: "Market Cap" },
];

function selectClass() {
  return "rounded-md border border-hairline bg-surface-raised px-2.5 py-1.5 text-xs text-ink-primary focus:border-series-1 focus:outline-none";
}

export function InteractiveScatterSection({ data }: { data: EarningsEventRecord[] }) {
  const [xField, setXField] = useState<(typeof X_OPTIONS)[number]["value"]>("epsSurprisePercent");
  const [yField, setYField] = useState<(typeof Y_OPTIONS)[number]["value"]>("nextDayReturn");
  const [groupBy, setGroupBy] = useState<GroupBy>("sector");

  return (
    <Card>
      <CardHeader
        title="Interactive Scatter Plot"
        subtitle="Hover any point for full event detail"
        action={
          <div className="flex flex-wrap gap-2">
            <select value={xField} onChange={(e) => setXField(e.target.value as typeof xField)} className={selectClass()}>
              {X_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  X: {o.label}
                </option>
              ))}
            </select>
            <select value={yField} onChange={(e) => setYField(e.target.value as typeof yField)} className={selectClass()}>
              {Y_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  Y: {o.label}
                </option>
              ))}
            </select>
            <select value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)} className={selectClass()}>
              {GROUP_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  Color by: {o.label}
                </option>
              ))}
            </select>
          </div>
        }
      />
      <div className="p-3">
        <EventScatterChart data={data} xField={xField} yField={yField} xLabel={X_OPTIONS.find((o) => o.value === xField)!.label} yLabel={Y_OPTIONS.find((o) => o.value === yField)!.label} groupBy={groupBy} height={420} />
      </div>
    </Card>
  );
}
