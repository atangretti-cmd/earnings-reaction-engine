import Link from "next/link";
import { getDatasetMeta, getFilteredEvents } from "@/lib/db/queries";
import { calculateEventStudy } from "@/lib/analytics/eventStudy";
import { summarizeSample } from "@/lib/analytics/stats";
import { DemoDataBadge } from "@/components/ui/Badge";
import { CumulativeReturnChart } from "@/components/charts/CumulativeReturnChart";
import { EventScatterChart } from "@/components/charts/EventScatterChart";
import { Footer } from "@/components/layout/Footer";
import { formatPercent } from "@/lib/utils/format";

export default async function LandingPage() {
  const [meta, events] = await Promise.all([getDatasetMeta(), getFilteredEvents({}, { take: 2000 })]);
  const s1d = summarizeSample(events.map((e) => e.nextDayReturn));
  const eventStudyPoints = calculateEventStudy(events, [-5, 20]);

  const cumulativeSeries = [
    { label: "Stock (avg)", color: "#3987e5", points: eventStudyPoints.map((p) => ({ day: p.day, value: p.avgCumulativeReturn })) },
    { label: "SPY (avg)", color: "#898781", points: eventStudyPoints.map((p) => ({ day: p.day, value: p.avgBenchmarkCumulativeReturn })) },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="border-b border-hairline px-4 py-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <div className="text-sm font-bold tracking-wide text-ink-primary">EARNINGS REACTION ENGINE</div>
            <div className="text-[11px] text-ink-muted">Historical Earnings Event Analytics</div>
          </div>
          <Link
            href="/dashboard"
            className="rounded-md border border-hairline px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-series-1 hover:text-series-1"
          >
            Open App →
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex justify-center">
            <DemoDataBadge />
          </div>
          <h1 className="mx-auto mt-5 max-w-3xl text-center text-3xl font-semibold leading-tight text-ink-primary sm:text-4xl">
            How stocks historically react to earnings surprises — quantified.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-center text-base text-ink-secondary">
            Analyze how stocks historically reacted to earnings surprises, revenue beats, guidance
            changes, sector, and market capitalization. Build rules-based strategies and backtest them
            against {meta.eventCount.toLocaleString()} historical earnings events across{" "}
            {meta.companyCount} companies.
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm font-medium text-status-warning">
            Historical analysis only. Not investment advice.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/database" className="rounded-md bg-series-1 px-5 py-2.5 text-sm font-semibold text-white hover:bg-series-1/90">
              Explore Earnings
            </Link>
            <Link href="/strategy-builder" className="rounded-md border border-hairline px-5 py-2.5 text-sm font-semibold text-ink-primary hover:border-series-1 hover:text-series-1">
              Build a Strategy
            </Link>
            <Link href="/reaction-analyzer" className="rounded-md border border-hairline px-5 py-2.5 text-sm font-semibold text-ink-primary hover:border-series-1 hover:text-series-1">
              Analyze Reactions
            </Link>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-hairline bg-surface p-4 text-center">
              <div className="text-2xl font-semibold tabular-nums text-ink-primary">{meta.eventCount}</div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-ink-muted">Earnings Events</div>
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4 text-center">
              <div className="text-2xl font-semibold tabular-nums text-ink-primary">{meta.companyCount}</div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-ink-muted">Companies</div>
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4 text-center">
              <div className={`text-2xl font-semibold tabular-nums ${(s1d.mean ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                {formatPercent(s1d.mean)}
              </div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-ink-muted">Avg 1-Day Reaction</div>
            </div>
            <div className="rounded-lg border border-hairline bg-surface p-4 text-center">
              <div className="text-2xl font-semibold tabular-nums text-ink-primary">{formatPercent(s1d.winRate, 0)}</div>
              <div className="mt-1 text-[11px] uppercase tracking-wide text-ink-muted">1-Day Win Rate</div>
            </div>
          </div>
        </section>

        <section className="border-t border-hairline bg-surface/40 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-lg font-semibold text-ink-primary">Live from the dataset</h2>
            <p className="mx-auto mt-1 max-w-xl text-center text-sm text-ink-secondary">
              Every chart on this site is computed live from the underlying (demo) dataset — nothing is a
              static mockup.
            </p>
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-hairline bg-surface p-4">
                <h3 className="mb-2 text-sm font-semibold text-ink-primary">Average Cumulative Post-Earnings Return</h3>
                <CumulativeReturnChart series={cumulativeSeries} height={280} />
              </div>
              <div className="rounded-lg border border-hairline bg-surface p-4">
                <h3 className="mb-2 text-sm font-semibold text-ink-primary">EPS Surprise vs. Next-Day Return</h3>
                <EventScatterChart data={events} xField="epsSurprisePercent" yField="nextDayReturn" xLabel="EPS Surprise %" yLabel="Next-Day Return" groupBy="sector" height={280} />
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-3">
            <div>
              <h3 className="text-sm font-semibold text-ink-primary">Reaction Analyzer</h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Build conditions on EPS surprise, revenue surprise, guidance, sector, and market cap, and
                see historical win rates and returns instantly.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink-primary">Strategy Builder</h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Simulate a rules-based earnings strategy with proper event-level and portfolio-level
                performance, Sharpe ratio, and max drawdown.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink-primary">Event Study</h3>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Compare day-by-day cumulative returns between two historical groups — e.g. guidance
                raised vs. lowered — from Day −5 to Day +20.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
