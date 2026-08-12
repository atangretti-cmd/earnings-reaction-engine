"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ZAxis,
} from "recharts";
import type { EarningsEventRecord } from "@/types/earnings";
import { CHART_COLORS, colorForIndex, marketCapCategory } from "./chartTheme";
import { formatPercent, formatPercentValue, formatDate } from "@/lib/utils/format";

export type GroupBy = "none" | "sector" | "guidanceStatus" | "marketCapCategory";

interface Props {
  data: EarningsEventRecord[];
  xField: "epsSurprisePercent" | "revenueSurprisePercent";
  yField: "nextDayReturn" | "twentyDayReturn";
  xLabel: string;
  yLabel: string;
  groupBy?: GroupBy;
  height?: number;
}

function groupKey(event: EarningsEventRecord, groupBy: GroupBy): string {
  switch (groupBy) {
    case "sector":
      return event.sector;
    case "guidanceStatus":
      return event.guidanceStatus;
    case "marketCapCategory":
      return marketCapCategory(event.marketCapAtEarnings);
    default:
      return "All Events";
  }
}

interface TooltipPayloadItem {
  payload: EarningsEventRecord;
}

function ScatterTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayloadItem[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const e = payload[0].payload;
  return (
    <div
      className="rounded-md border px-3 py-2 text-xs shadow-lg"
      style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
    >
      <div className="mb-1 font-semibold text-ink-primary">
        {e.ticker} — {e.companyName}
      </div>
      <div className="text-ink-muted">{formatDate(e.earningsDate)}</div>
      <div className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-ink-secondary">
        <span>EPS Surprise</span>
        <span className="text-right tabular-nums">{formatPercentValue(e.epsSurprisePercent)}</span>
        <span>Revenue Surprise</span>
        <span className="text-right tabular-nums">{formatPercentValue(e.revenueSurprisePercent)}</span>
        <span>Guidance</span>
        <span className="text-right">{e.guidanceStatus}</span>
        <span>1-Day Return</span>
        <span className="text-right tabular-nums">{formatPercent(e.nextDayReturn)}</span>
        <span>20-Day Return</span>
        <span className="text-right tabular-nums">{formatPercent(e.twentyDayReturn)}</span>
      </div>
    </div>
  );
}

export function EventScatterChart({ data, xField, yField, xLabel, yLabel, groupBy = "none", height = 340 }: Props) {
  const filtered = data.filter((e) => e[xField] !== null);
  const groups = new Map<string, EarningsEventRecord[]>();
  for (const event of filtered) {
    const key = groupKey(event, groupBy);
    const arr = groups.get(key) ?? [];
    arr.push(event);
    groups.set(key, arr);
  }
  const groupEntries = [...groups.entries()];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ScatterChart margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
        <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
        <XAxis
          type="number"
          dataKey={xField}
          name={xLabel}
          unit="%"
          stroke={CHART_COLORS.axis}
          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
          label={{ value: xLabel, position: "insideBottom", offset: -4, fill: CHART_COLORS.axis, fontSize: 11 }}
        />
        <YAxis
          type="number"
          dataKey={yField}
          name={yLabel}
          tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
          stroke={CHART_COLORS.axis}
          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
          label={{ value: yLabel, angle: -90, position: "insideLeft", fill: CHART_COLORS.axis, fontSize: 11 }}
        />
        <ZAxis range={[28, 28]} />
        <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: "3 3", stroke: CHART_COLORS.grid }} />
        {groupBy !== "none" && <Legend wrapperStyle={{ fontSize: 11, color: CHART_COLORS.axis }} />}
        {groupEntries.map(([key, events], i) => (
          <Scatter key={key} name={key} data={events} fill={colorForIndex(i)} fillOpacity={0.75} />
        ))}
      </ScatterChart>
    </ResponsiveContainer>
  );
}
