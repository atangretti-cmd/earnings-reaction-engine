import type { Metadata } from "next";
import { getFilteredEvents, getDistinctSectors, getDistinctIndustries } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { summarizeSample, mean } from "@/lib/analytics/stats";
import { FilterBar } from "@/components/filters/FilterBar";
import { StatTile, Card, CardHeader } from "@/components/ui/Card";
import { SmallSampleWarning } from "@/components/ui/Badge";
import { InteractiveScatterSection } from "@/components/charts/InteractiveScatterSection";
import { formatPercent, formatDate } from "@/lib/utils/format";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Reaction Analyzer",
  description: "Build historical conditions on EPS surprise, revenue surprise, guidance, sector, and market cap, and see how stocks reacted.",
};

const HOLDING_FIELDS = [
  { key: "1d" as const, label: "1-Day", ret: "nextDayReturn" as const, excess: "nextDayExcessReturn" as const },
  { key: "5d" as const, label: "5-Day", ret: "fiveDayReturn" as const, excess: "fiveDayExcessReturn" as const },
  { key: "20d" as const, label: "20-Day", ret: "twentyDayReturn" as const, excess: "twentyDayExcessReturn" as const },
  { key: "60d" as const, label: "60-Day", ret: "sixtyDayReturn" as const, excess: "sixtyDayExcessReturn" as const },
];

export default async function ReactionAnalyzerPage({ searchParams }: PageProps<"/reaction-analyzer">) {
  const resolvedParams = await searchParams;
  const filters = parseFilters(resolvedParams as Record<string, string | string[] | undefined>);
  const hasConditions = Object.values(filters).some((v) => v !== undefined);

  const [events, sectors, industries] = await Promise.all([
    getFilteredEvents(filters, { take: 2000 }),
    getDistinctSectors(),
    getDistinctIndustries(),
  ]);

  const rows = HOLDING_FIELDS.map((f) => {
    const returns = events.map((e) => e[f.ret]);
    const excess = events.map((e) => e[f.excess]);
    return { ...f, summary: summarizeSample(returns), avgExcess: mean(excess) };
  });

  const best1d = events.length
    ? events.reduce((a, b) => (b.nextDayReturn > a.nextDayReturn ? b : a))
    : null;
  const worst1d = events.length
    ? events.reduce((a, b) => (b.nextDayReturn < a.nextDayReturn ? b : a))
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Reaction Analyzer</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Build a condition (e.g. Technology sector, EPS surprise &gt; 10%, guidance raised) and see how
          matching earnings events historically reacted.
        </p>
      </div>

      <FilterBar sectors={sectors} industries={industries} />

      {!hasConditions && (
        <Card className="p-4 text-sm text-ink-secondary">
          No conditions applied yet — showing all {events.length} events in the dataset. Use the filters
          above to build a condition, e.g. <span className="text-ink-primary">Sector = Technology</span>,{" "}
          <span className="text-ink-primary">EPS Surprise Min = 10</span>,{" "}
          <span className="text-ink-primary">Guidance = Raised</span>.
        </Card>
      )}

      {events.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-muted">
          No earnings events match this condition. Try widening your criteria.
        </Card>
      ) : (
        <>
          <SmallSampleWarning n={events.length} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Matching Events" value={events.length.toLocaleString()} />
            <StatTile label="Companies" value={new Set(events.map((e) => e.ticker)).size.toLocaleString()} />
            <StatTile label="1D Win Rate" value={formatPercent(rows[0].summary.winRate, 1)} />
            <StatTile label="Std Dev (1D)" value={formatPercent(rows[0].summary.stdDev)} />
          </div>

          <Card>
            <CardHeader title="Returns by Holding Period" subtitle="Event-level: each matching event treated as one observation" />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wide text-ink-muted">
                    <th className="px-4 py-2 font-medium">Period</th>
                    <th className="px-4 py-2 font-medium">Avg Return</th>
                    <th className="px-4 py-2 font-medium">Median Return</th>
                    <th className="px-4 py-2 font-medium">Win Rate</th>
                    <th className="px-4 py-2 font-medium">Std Dev</th>
                    <th className="px-4 py-2 font-medium">25th Pct</th>
                    <th className="px-4 py-2 font-medium">75th Pct</th>
                    <th className="px-4 py-2 font-medium">Avg Excess vs SPY</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key} className="border-b border-hairline last:border-0">
                      <td className="px-4 py-2.5 font-medium text-ink-primary">{r.label}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(r.summary.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercent(r.summary.mean)}
                      </td>
                      <td className={`px-4 py-2.5 tabular-nums ${(r.summary.median ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercent(r.summary.median)}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-ink-secondary">{formatPercent(r.summary.winRate, 1)}</td>
                      <td className="px-4 py-2.5 tabular-nums text-ink-secondary">{formatPercent(r.summary.stdDev)}</td>
                      <td className="px-4 py-2.5 tabular-nums text-ink-secondary">{formatPercent(r.summary.p25)}</td>
                      <td className="px-4 py-2.5 tabular-nums text-ink-secondary">{formatPercent(r.summary.p75)}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(r.avgExcess ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercent(r.avgExcess)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <InteractiveScatterSection data={events} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {best1d && (
              <Card className="p-4">
                <div className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                  Best Event (1-Day Return)
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <Link href={`/stocks/${best1d.ticker}`} className="font-semibold text-series-1 hover:underline">
                    {best1d.ticker} — {best1d.companyName}
                  </Link>
                  <span className="tabular-nums font-semibold text-status-good">{formatPercent(best1d.nextDayReturn)}</span>
                </div>
                <div className="mt-1 text-xs text-ink-muted">{formatDate(best1d.earningsDate)}</div>
              </Card>
            )}
            {worst1d && (
              <Card className="p-4">
                <div className="text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                  Worst Event (1-Day Return)
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <Link href={`/stocks/${worst1d.ticker}`} className="font-semibold text-series-1 hover:underline">
                    {worst1d.ticker} — {worst1d.companyName}
                  </Link>
                  <span className="tabular-nums font-semibold text-status-critical">{formatPercent(worst1d.nextDayReturn)}</span>
                </div>
                <div className="mt-1 text-xs text-ink-muted">{formatDate(worst1d.earningsDate)}</div>
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  );
}
