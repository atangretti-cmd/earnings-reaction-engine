import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCompanyByTicker, getEventsForTicker } from "@/lib/db/queries";
import { summarizeByGuidanceForPeriod } from "@/lib/analytics/aggregate";
import { summarizeSample } from "@/lib/analytics/stats";
import { Card, CardHeader, StatTile } from "@/components/ui/Card";
import { GuidanceBadge } from "@/components/ui/Badge";
import { EventScatterChart } from "@/components/charts/EventScatterChart";
import { ReturnBarChart } from "@/components/charts/ReturnBarChart";
import { CumulativeReturnChart } from "@/components/charts/CumulativeReturnChart";
import { formatCurrency, formatDate, formatMarketCap, formatPercent, formatPercentValue } from "@/lib/utils/format";

export async function generateMetadata({ params }: PageProps<"/stocks/[ticker]">): Promise<Metadata> {
  const { ticker } = await params;
  const company = await getCompanyByTicker(ticker);
  if (!company) return { title: "Stock Not Found" };
  return {
    title: `${company.ticker} — ${company.companyName}`,
    description: `Historical earnings-reaction data for ${company.companyName} (${company.ticker}).`,
  };
}

export default async function StockDetailPage({ params }: PageProps<"/stocks/[ticker]">) {
  const { ticker } = await params;
  const company = await getCompanyByTicker(ticker);
  if (!company) notFound();

  const events = await getEventsForTicker(ticker);

  const returnRow = summarizeSample(events.map((e) => e.nextDayReturn));
  const guidanceBars = summarizeByGuidanceForPeriod(events, "1d").map((g) => ({ key: g.key, value: g.avgReturn, n: g.n }));

  const cumulativePoints = events.reduce<{ day: number; value: number }[]>((acc, e, i) => {
    const priorEquity = i === 0 ? 1 : acc[i - 1].value + 1;
    acc.push({ day: i, value: priorEquity * (1 + e.nextDayReturn) - 1 });
    return acc;
  }, []);
  const cumulative = cumulativePoints.length > 0 ? cumulativePoints[cumulativePoints.length - 1].value + 1 : 1;

  const dateReturnBars = events.map((e) => ({
    key: formatDate(e.earningsDate).replace(/, \d{4}$/, ""),
    value: e.nextDayReturn,
    n: 1,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-semibold text-ink-primary">{company.ticker}</h1>
          <span className="text-sm text-ink-secondary">{company.companyName}</span>
        </div>
        <div className="mt-1 text-sm text-ink-muted">
          {company.sector} · {company.industry}
        </div>
      </div>

      {events.length === 0 ? (
        <Card className="p-8 text-center text-sm text-ink-muted">
          No earnings events are on file for {company.ticker} in the current dataset.
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Earnings Events" value={events.length} />
            <StatTile
              label="Avg 1D Reaction"
              value={formatPercent(returnRow.mean)}
              valueClassName={(returnRow.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}
            />
            <StatTile label="1D Win Rate" value={formatPercent(returnRow.winRate, 1)} />
            <StatTile label="Cumulative Reaction Return" value={formatPercent(cumulative - 1)} valueClassName={cumulative >= 1 ? "text-status-good" : "text-status-critical"} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="EPS Surprise vs. Next-Day Return" />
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
              <CardHeader title="Earnings-Date Return History" subtitle="1-day reaction per earnings date" />
              <div className="p-3">
                <ReturnBarChart data={dateReturnBars} />
              </div>
            </Card>
            <Card>
              <CardHeader title="Average Return by Guidance" />
              <div className="p-3">
                <ReturnBarChart data={guidanceBars} />
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader title="Cumulative Earnings-Event Performance" subtitle="Compounded 1-day reaction returns across all earnings events, in order" />
            <div className="p-3">
              <CumulativeReturnChart series={[{ label: company.ticker, color: "#3987e5", points: cumulativePoints }]} height={300} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Earnings History" subtitle={`${events.length} events`} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] text-sm">
                <thead>
                  <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wide text-ink-muted">
                    <th className="px-3 py-2 font-medium">Date</th>
                    <th className="px-3 py-2 font-medium">EPS Est.</th>
                    <th className="px-3 py-2 font-medium">EPS Actual</th>
                    <th className="px-3 py-2 font-medium">EPS Surprise</th>
                    <th className="px-3 py-2 font-medium">Rev. Est. ($M)</th>
                    <th className="px-3 py-2 font-medium">Rev. Actual ($M)</th>
                    <th className="px-3 py-2 font-medium">Rev. Surprise</th>
                    <th className="px-3 py-2 font-medium">Guidance</th>
                    <th className="px-3 py-2 font-medium">Mkt Cap</th>
                    <th className="px-3 py-2 font-medium">1D</th>
                    <th className="px-3 py-2 font-medium">5D</th>
                    <th className="px-3 py-2 font-medium">20D</th>
                    <th className="px-3 py-2 font-medium">60D</th>
                    <th className="px-3 py-2 font-medium">1D vs SPY</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => (
                    <tr key={e.id} className="border-b border-hairline last:border-0">
                      <td className="px-3 py-2 text-ink-secondary">{formatDate(e.earningsDate)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-secondary">{formatCurrency(e.estimatedEps)}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-secondary">{formatCurrency(e.actualEps)}</td>
                      <td className={`px-3 py-2 tabular-nums ${(e.epsSurprisePercent ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercentValue(e.epsSurprisePercent)}
                      </td>
                      <td className="px-3 py-2 tabular-nums text-ink-secondary">{e.estimatedRevenue?.toFixed(0) ?? "N/A"}</td>
                      <td className="px-3 py-2 tabular-nums text-ink-secondary">{e.actualRevenue?.toFixed(0) ?? "N/A"}</td>
                      <td className={`px-3 py-2 tabular-nums ${(e.revenueSurprisePercent ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                        {formatPercentValue(e.revenueSurprisePercent)}
                      </td>
                      <td className="px-3 py-2">
                        <GuidanceBadge status={e.guidanceStatus} />
                      </td>
                      <td className="px-3 py-2 tabular-nums text-ink-secondary">{formatMarketCap(e.marketCapAtEarnings)}</td>
                      <td className={`px-3 py-2 tabular-nums ${e.nextDayReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(e.nextDayReturn)}</td>
                      <td className={`px-3 py-2 tabular-nums ${e.fiveDayReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(e.fiveDayReturn)}</td>
                      <td className={`px-3 py-2 tabular-nums ${e.twentyDayReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(e.twentyDayReturn)}</td>
                      <td className={`px-3 py-2 tabular-nums ${e.sixtyDayReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(e.sixtyDayReturn)}</td>
                      <td className={`px-3 py-2 tabular-nums ${e.nextDayExcessReturn >= 0 ? "text-status-good" : "text-status-critical"}`}>{formatPercent(e.nextDayExcessReturn)}</td>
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
