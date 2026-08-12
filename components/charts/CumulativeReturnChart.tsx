"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from "recharts";
import { CHART_COLORS } from "./chartTheme";
import { formatPercent } from "@/lib/utils/format";

export interface CumulativeSeries {
  label: string;
  color: string;
  points: { day: number; value: number | null }[];
}

interface TooltipEntry {
  name: string;
  value: number;
  color: string;
}

function CumulativeTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: number }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="rounded-md border px-3 py-2 text-xs shadow-lg"
      style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
    >
      <div className="mb-1 font-semibold text-ink-primary">Day {label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4" style={{ color: p.color }}>
          <span>{p.name}</span>
          <span className="tabular-nums">{formatPercent(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function CumulativeReturnChart({ series, height = 340 }: { series: CumulativeSeries[]; height?: number }) {
  const dayMap = new Map<number, Record<string, number | null>>();
  for (const s of series) {
    for (const p of s.points) {
      const row = dayMap.get(p.day) ?? {};
      row[s.label] = p.value;
      dayMap.set(p.day, row);
    }
  }
  const chartData = [...dayMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([day, values]) => ({ day, ...values }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
        <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" />
        <XAxis
          dataKey="day"
          stroke={CHART_COLORS.axis}
          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
          label={{ value: "Trading Days Relative to Reaction Day (Day 0)", position: "insideBottom", offset: -4, fill: CHART_COLORS.axis, fontSize: 11 }}
        />
        <YAxis
          tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
          stroke={CHART_COLORS.axis}
          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
        />
        <ReferenceLine x={0} stroke={CHART_COLORS.axis} strokeDasharray="3 3" />
        <ReferenceLine y={0} stroke={CHART_COLORS.axis} />
        <Tooltip content={<CumulativeTooltip />} />
        <Legend wrapperStyle={{ fontSize: 11, color: CHART_COLORS.axis }} />
        {series.map((s) => (
          <Line
            key={s.label}
            type="monotone"
            dataKey={s.label}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
