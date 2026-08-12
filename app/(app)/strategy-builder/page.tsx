import type { Metadata } from "next";
import Link from "next/link";
import { getFilteredEvents, getDistinctSectors, getDistinctIndustries } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { calculateStrategyPerformance } from "@/lib/analytics/strategy";
import type { HoldingPeriod } from "@/types/earnings";
import { FilterBar } from "@/components/filters/FilterBar";
import { HoldingPeriodSelector } from "@/components/filters/HoldingPeriodSelector";
import { StatTile, Card, CardHeader } from "@/components/ui/Card";
import { SmallSampleWarning } from "@/components/ui/Badge";
import { CumulativeReturnChart } from "@/components/charts/CumulativeReturnChart";
import { formatPercent, formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Strategy Builder",
  description: "Simulate a rules-based earnings strategy across the historical dataset with event-level and portfolio-level performance.",
};

function isHoldingPeriod(v: string | undefined): v is HoldingPeriod {
  return v === "1d" || v === "5d" || v === "20d" || v === "60d";
}

export default async function StrategyBuilderPage({ searchParams }: PageProps<"/strategy-builder">) {
  const resolvedParams = await searchParams;
  const rawParams = resolvedParams as Record<string, string | string[] | undefined>;
  const filters = parseFilters(rawParams);
  const periodParam = Array.isArray(rawParams.period) ? rawParams.period[0] : rawParams.period;
  const period: HoldingPeriod = isHoldingPeriod(periodParam) ? periodParam : "20d";

  const [events, sectors, industries] = await Promise.all([
    getFilteredEvents(filters, { take: 2000, orderBy: "earningsDateAsc" }),
    getDistinctSectors(),
    getDistinctIndustries(),
  ]);

  const result = calculateStrategyPerformance(events, period);
  const { eventLevel, portfolioLevel, trades } = result;

  const equityCurveSeries = [
    {
      label: "Portfolio Equity (cumulative return)",
      color: "#3987e5",
      points: [
        { day: 0, value: 0 },
        ...portfolioLevel.buckets.map((b, i) => ({ day: i + 1, value: b.cumulativeEquity - 1 })),
      ],
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Strategy Builder</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Define a historical rule with the filters below, choose a holding period, and simulate what
          entering every matching earnings event would have done.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterBar sectors={sectors} industries={industries} preserveParams={["period"]} />
      </div>
      <HoldingPeriodSelector current={period} />

      {events.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-muted">
          No earnings events match this rule. Try widening your filter criteria.
        </Card>
      ) : (
        <>
          <SmallSampleWarning n={eventLevel.n} />

          <Card className="p-4 text-xs leading-relaxed text-ink-secondary">
            <strong className="text-ink-primary">Event-level vs. portfolio-level:</strong> Event-level
            statistics treat every matching earnings event as one independent trade — useful for
            understanding the typical outcome of the signal. Portfolio-level statistics instead group
            trades into non-overlapping rebalance windows sized to the holding period and compound them
            sequentially, avoiding double-counting capital across trades that overlap in calendar time.
            See the <Link href="/methodology" className="text-series-1 hover:underline">Methodology page</Link> for
            the full explanation.
          </Card>

          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink-primary">Event-Level Performance</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              <StatTile label="Trades" value={eventLevel.n} />
              <StatTile label="Win Rate" value={formatPercent(eventLevel.winRate, 1)} />
              <StatTile
                label="Avg Return"
                value={formatPercent(eventLevel.avgReturn)}
                valueClassName={(eventLevel.avgReturn ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
              />
              <StatTile label="Median Return" value={formatPercent(eventLevel.medianReturn)} />
              <StatTile label="Std Dev" value={formatPercent(eventLevel.stdDevReturn)} />
              <StatTile
                label="Avg Excess vs SPY"
                value={formatPercent(eventLevel.avgExcessReturn)}
                valueClassName={(eventLevel.avgExcessReturn ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
              />
              <StatTile
                label="Best / Worst"
                value={
                  <span className="text-sm">
                    <span className="text-status-good">{formatPercent(eventLevel.bestEvent?.return)}</span>
                    {" / "}
                    <span className="text-status-critical">{formatPercent(eventLevel.worstEvent?.return)}</span>
                  </span>
                }
              />
            </div>
          </div>

          <div>
            <h2 className="mb-2 text-sm font-semibold text-ink-primary">Portfolio-Level Performance</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              <StatTile label="Rebalance Periods" value={portfolioLevel.numRebalancePeriods} />
              <StatTile
                label="Total Return"
                value={formatPercent(portfolioLevel.totalReturn)}
                valueClassName={(portfolioLevel.totalReturn ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
              />
              <StatTile
                label="Annualized Return"
                value={portfolioLevel.annualizedReturn !== null ? formatPercent(portfolioLevel.annualizedReturn) : "Insufficient history"}
              />
              <StatTile label="Sharpe Ratio" value={portfolioLevel.sharpeRatio !== null ? portfolioLevel.sharpeRatio.toFixed(2) : "N/A"} />
              <StatTile
                label="Max Drawdown"
                value={formatPercent(portfolioLevel.maxDrawdown)}
                valueClassName="text-status-critical"
              />
            </div>
          </div>

          <Card>
            <CardHeader title="Equity Curve" subtitle="Non-overlapping, equal-weighted rebalance periods compounded sequentially" />
            <div className="p-3">
              <CumulativeReturnChart series={equityCurveSeries} height={300} />
            </div>
          </Card>

          <Card>
            <CardHeader title="All Trades" subtitle={`${trades.length} trades, sorted by earnings date`} />
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="sticky top-0 bg-surface">
                  <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wide text-ink-muted">
                    <th className="px-4 py-2 font-medium">Ticker</th>
                    <th className="px-4 py-2 font-medium">Date</th>
                    <th className="px-4 py-2 font-medium">Entry</th>
                    <th className="px-4 py-2 font-medium">Exit</th>
                    <th className="px-4 py-2 font-medium">Return</th>
                    <th className="px-4 py-2 font-medium">Excess vs SPY</th>
                  </tr>
                </thead>
                <tbody>
                  {trades.map((t) => (
                    <tr key={t.id} className="border-b border-hairline last:border-0">
                      <td className="px-4 py-2">
                        <Link href={`/stocks/${t.ticker}`} className="font-medium text-series-1 hover:underline">
                          {t.ticker}
                        </Link>
                      </td>
                      <td className="px-4 py-2 text-ink-secondary">{formatDate(t.earningsDate)}</td>
                      <td className="px-4 py-2 tabular-nums text-ink-secondary">${t.entryPrice.toFixed(2)}</td>
                      <td className="px-4 py-2 tabular-nums text-ink-secondary">${t.exitPrice.toFixed(2)}</td>
                      <td className={`px-4 py-2 tabular-nums ${t.return >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercent(t.return)}
                      </td>
                      <td className={`px-4 py-2 tabular-nums ${t.excessReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercent(t.excessReturn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
