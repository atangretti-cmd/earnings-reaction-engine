"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";
import { CHART_COLORS } from "./chartTheme";
import { formatPercent } from "@/lib/utils/format";

export interface BarDatum {
  key: string;
  value: number | null;
  n: number;
}

function BarTooltip({ active, payload }: { active?: boolean; payload?: { payload: BarDatum }[] }) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-md border px-3 py-2 text-xs shadow-lg"
      style={{ background: CHART_COLORS.tooltipBg, borderColor: CHART_COLORS.tooltipBorder }}
    >
      <div className="font-semibold text-ink-primary">{d.key}</div>
      <div className="mt-0.5 text-ink-secondary">
        Avg return: <span className="tabular-nums">{formatPercent(d.value)}</span>
      </div>
      <div className="text-ink-muted">n = {d.n}</div>
    </div>
  );
}

export function ReturnBarChart({ data, height = 300 }: { data: BarDatum[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
        <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="key" stroke={CHART_COLORS.axis} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} />
        <YAxis
          tickFormatter={(v: number) => `${(v * 100).toFixed(0)}%`}
          stroke={CHART_COLORS.axis}
          tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
        />
        <ReferenceLine y={0} stroke={CHART_COLORS.axis} />
        <Tooltip content={<BarTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="value" radius={[3, 3, 0, 0]} maxBarSize={48}>
          {data.map((d, i) => (
            <Cell key={i} fill={(d.value ?? 0) >= 0 ? CHART_COLORS.good : CHART_COLORS.critical} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
