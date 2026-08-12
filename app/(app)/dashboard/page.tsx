import type { Metadata } from "next";
import { getFilteredEvents, getDistinctSectors, getDistinctIndustries } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { summarizeSample, winRate, mean } from "@/lib/analytics/stats";
import { summarizeByGuidanceForPeriod, summarizeBySector, summarizeGuidanceCombinations } from "@/lib/analytics/aggregate";
import { calculateEventStudy } from "@/lib/analytics/eventStudy";
import { buildHistogram } from "@/lib/analytics/histogram";
import { FilterBar } from "@/components/filters/FilterBar";
import { StatTile, Card, CardHeader } from "@/components/ui/Card";
import { EventScatterChart } from "@/components/charts/EventScatterChart";
import { ReturnBarChart } from "@/components/charts/ReturnBarChart";
import { HistogramChart } from "@/components/charts/HistogramChart";
import { CumulativeReturnChart } from "@/components/charts/CumulativeReturnChart";
import { formatPercent, formatPercentValue } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Aggregate historical earnings-reaction statistics across the full demo dataset.",
};

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const resolvedParams = await searchParams;
  const filters = parseFilters(resolvedParams as Record<string, string | string[] | undefined>);

  const [events, sectors, industries] = await Promise.all([
    getFilteredEvents(filters, { take: 2000 }),
    getDistinctSectors(),
    getDistinctIndustries(),
  ]);

  const next1d = events.map((e) => e.nextDayReturn);
  const next5d = events.map((e) => e.fiveDayReturn);
  const next20d = events.map((e) => e.twentyDayReturn);
  const next60d = events.map((e) => e.sixtyDayReturn);
  const excess1d = events.map((e) => e.nextDayExcessReturn);
  const epsSurprises = events.map((e) => e.epsSurprisePercent).filter((v): v is number => v !== null);
  const revSurprises = events.map((e) => e.revenueSurprisePercent).filter((v): v is number => v !== null);

  const s1d = summarizeSample(next1d);
  const s5d = summarizeSample(next5d);
  const s20d = summarizeSample(next20d);
  const s60d = summarizeSample(next60d);
  const outperformRate = winRate(excess1d);

  const uniqueCompanies = new Set(events.map((e) => e.ticker)).size;
  const guidanceBars = summarizeByGuidanceForPeriod(events, "1d").map((g) => ({ key: g.key, value: g.avgReturn, n: g.n }));
  const sectorBars = summarizeBySector(events).map((g) => ({ key: g.key, value: g.avgReturn1d, n: g.n }));
  const histogramBins = buildHistogram(next1d, 16);
  const eventStudyPoints = calculateEventStudy(events, [-5, 20]);
  const guidanceCombinations = summarizeGuidanceCombinations(events);

  const cumulativeSeries = [
    {
      label: "Stock (avg)",
      color: "#3987e5",
      points: eventStudyPoints.map((p) => ({ day: p.day, value: p.avgCumulativeReturn })),
    },
    {
      label: "SPY (avg)",
      color: "#898781",
      points: eventStudyPoints.map((p) => ({ day: p.day, value: p.avgBenchmarkCumulativeReturn })),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Aggregate statistics across {events.length} earnings events{filters.ticker || filters.sector ? " matching the current filters" : ""}.
        </p>
      </div>

      <FilterBar sectors={sectors} industries={industries} />

      {events.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-muted">
          No earnings events match the current filters. Try widening your filter criteria.
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatTile label="Earnings Events" value={events.length.toLocaleString()} />
            <StatTile label="Companies" value={uniqueCompanies.toLocaleString()} />
            <StatTile
              label="Avg 1D Return"
              value={formatPercent(s1d.mean)}
              valueClassName={(s1d.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile
              label="Median 1D Return"
              value={formatPercent(s1d.median)}
              valueClassName={(s1d.median ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile label="1D Win Rate" value={formatPercent(s1d.winRate, 1)} />
            <StatTile
              label="Avg 5D Return"
              value={formatPercent(s5d.mean)}
              valueClassName={(s5d.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile
              label="Avg 20D Return"
              value={formatPercent(s20d.mean)}
              valueClassName={(s20d.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile
              label="Avg 60D Return"
              value={formatPercent(s60d.mean)}
              valueClassName={(s60d.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile label="Outperformed SPY (1D)" value={formatPercent(outperformRate, 1)} />
            <StatTile label="Avg EPS Surprise" value={formatPercentValue(mean(epsSurprises))} />
            <StatTile label="Avg Revenue Surprise" value={formatPercentValue(mean(revSurprises))} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="EPS Surprise vs. Next-Day Return" subtitle="Each point is one earnings event" />
              <div className="p-3">
                <EventScatterChart data={events} xField="epsSurprisePercent" yField="nextDayReturn" xLabel="EPS Surprise %" yLabel="Next-Day Return" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Revenue Surprise vs. Next-Day Return" />
              <div className="p-3">
                <EventScatterChart data={events} xField="revenueSurprisePercent" yField="nextDayReturn" xLabel="Revenue Surprise %" yLabel="Next-Day Return" />
              </div>
            </Card>
            <Card>
              <CardHeader title="EPS Surprise vs. 20-Day Return" />
              <div className="p-3">
                <EventScatterChart data={events} xField="epsSurprisePercent" yField="twentyDayReturn" xLabel="EPS Surprise %" yLabel="20-Day Return" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Revenue Surprise vs. 20-Day Return" />
              <div className="p-3">
                <EventScatterChart data={events} xField="revenueSurprisePercent" yField="twentyDayReturn" xLabel="Revenue Surprise %" yLabel="20-Day Return" />
              </div>
            </Card>
            <Card>
              <CardHeader title="Average 1-Day Return by Guidance" />
              <div className="p-3">
                <ReturnBarChart data={guidanceBars} />
              </div>
            </Card>
            <Card>
              <CardHeader title="1-Day Return Distribution" />
              <div className="p-3">
                <HistogramChart bins={histogramBins} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Average Cumulative Post-Earnings Return" subtitle="Day 0 = reaction day, relative to Day −1 close" />
              <div className="p-3">
                <CumulativeReturnChart series={cumulativeSeries} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Average 1-Day Return by Sector" />
              <div className="p-3">
                <ReturnBarChart data={sectorBars} height={Math.max(300, sectorBars.length * 34)} />
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="Guidance Analysis"
              subtitle="Isolating whether guidance direction or the surprise itself drives the reaction"
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wide text-ink-muted">
                    <th className="px-4 py-2 font-medium">Combination</th>
                    <th className="px-4 py-2 font-medium">n</th>
                    <th className="px-4 py-2 font-medium">Avg 1D</th>
                    <th className="px-4 py-2 font-medium">Avg 5D</th>
                    <th className="px-4 py-2 font-medium">Avg 20D</th>
                    <th className="px-4 py-2 font-medium">Avg 60D</th>
                  </tr>
                </thead>
                <tbody>
                  {guidanceCombinations.map((c) => (
                    <tr key={c.label} className="border-b border-hairline last:border-0">
                      <td className="px-4 py-2.5 font-medium text-ink-primary">{c.label}</td>
                      <td className="px-4 py-2.5 tabular-nums text-ink-muted">{c.n}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(c.avgReturn1d ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(c.avgReturn1d)}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(c.avgReturn5d ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(c.avgReturn5d)}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(c.avgReturn20d ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(c.avgReturn20d)}</td>
                      <td className={`px-4 py-2.5 tabular-nums ${(c.avgReturn60d ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(c.avgReturn60d)}</td>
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
