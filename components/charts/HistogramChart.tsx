"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { CHART_COLORS } from "./chartTheme";
import type { HistogramBin } from "@/lib/analytics/histogram";

function HistTooltip({ active, payload }: { active?: boolean; payload?: { payload: HistogramBin }[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-md border px-3 py-2 text-xs shadow-lg"
      style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
    >
      <div className="text-ink-secondary">Return ≈ {d.label}</div>
      <div className="text-ink-muted">{d.count} events</div>
    </div>
  );
}

export function HistogramChart({ bins, height = 280 }: { bins: HistogramBin[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={bins} margin={{ top: 8, right: 16, bottom: 8, left: 8 }} barCategoryGap={2}>
        <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" stroke={CHART_COLORS.axis} tick={{ fontSize: 10, fill: CHART_COLORS.axis }} interval={1} />
        <YAxis stroke={CHART_COLORS.axis} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} allowDecimals={false} />
        <Tooltip content={<HistTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="count" radius={[2, 2, 0, 0]}>
          {bins.map((b, i) => (
            <Cell key={i} fill={b.midpoint >= 0 ? CHART_COLORS.good : CHART_COLORS.critical} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
