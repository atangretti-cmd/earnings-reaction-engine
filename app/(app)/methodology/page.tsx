import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology",
  description: "Formulas, timing rules, and statistical assumptions behind every calculation in the Earnings Reaction Engine.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-hairline pb-6 last:border-0">
      <h2 className="text-base font-semibold text-ink-primary">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink-secondary">{children}</div>
    </section>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-md border border-hairline bg-surface-raised px-3 py-2 font-mono text-xs text-ink-primary">
      {children}
    </pre>
  );
}

export default function MethodologyPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Methodology</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Every number on this site is computed by a small set of shared functions (see{" "}
          <code className="text-ink-primary">lib/analytics/</code> in the source) so calculation logic
          never forks between pages. This page documents exactly what each one does and, more
          importantly, what it deliberately does <em>not</em> do.
        </p>
      </div>

      <Section title="EPS Surprise">
        <Formula>{`EPS Surprise % = (Actual EPS − Estimated EPS) / |Estimated EPS| × 100`}</Formula>
        <p>
          The absolute value in the denominator matters: without it, a company with a negative estimated
          EPS (i.e. consensus expected a loss) would show a sign-flipped, nonsensical surprise percentage
          for a genuine improvement. When Estimated EPS is exactly <code>0</code>, the percentage is
          mathematically undefined (any nonzero beat would be an infinite percentage) — this returns{" "}
          <code>null</code>, shown as &quot;N/A&quot; in the UI, rather than <code>Infinity</code>. The
          same applies when either value is missing.
        </p>
      </Section>

      <Section title="Revenue Surprise">
        <Formula>{`Revenue Surprise % = (Actual Revenue − Estimated Revenue) / Estimated Revenue × 100`}</Formula>
        <p>
          Revenue estimates are conventionally positive, so no absolute value is needed in the
          denominator — but a zero or negative estimate (a data-quality problem, not a real scenario) is
          still guarded against and returns <code>null</code> rather than dividing by zero.
        </p>
      </Section>

      <Section title="Earnings Timing & Look-Ahead Bias">
        <p>
          The single most important rule in this dataset: <strong className="text-ink-primary">no
          price data from before the earnings release is ever treated as available after it.</strong> The
          reaction window starts at &quot;Day 0&quot;, resolved as follows:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <strong className="text-ink-primary">After-market release:</strong> Day 0 = the next trading
            day. The release happens after that day&apos;s close, so the earliest possible reaction is the
            following session.
          </li>
          <li>
            <strong className="text-ink-primary">Before-market release:</strong> Day 0 = the earnings date
            itself (rolled forward to the next trading day if it falls on a weekend). The release happens
            before that day&apos;s open, so the reaction begins immediately.
          </li>
        </ul>
        <p>
          <code>stock_price_before_earnings</code> is always the close on the trading day immediately
          preceding Day 0 — never a price from Day 0 or later.
        </p>
      </Section>

      <Section title="Entry Price, Exit Prices & the Opening Gap">
        <p>
          <code>entry_price</code> is modeled as Day 0&apos;s <strong className="text-ink-primary">open</strong> —
          the first price at which the market has had a chance to react to (already-public) news. The
          1-day return is the return from that entry price to Day 0&apos;s close, i.e. it deliberately
          excludes the pre-market/overnight gap, because a real order can only be filled once the market
          opens. The 5/20/60-day returns are measured from that same entry price to the close 5, 20, and
          60 trading days later (Day 0 counted as the first day).
        </p>
        <p>
          This is a stricter, more conservative convention than measuring close-to-close from the prior
          day — it intentionally captures less of the total move than a same-day academic &quot;CAR&quot;
          calculation would, because a trader could not have captured the gap.
        </p>
      </Section>

      <Section title="Event Study: Cumulative Return">
        <p>
          The Event Study page uses the standard academic convention instead: cumulative return at
          relative day <em>k</em> is measured close-to-close from Day −1 (not from the intraday Day-0
          entry price used elsewhere). This is why a strategy&apos;s realized 1-day return and the Event
          Study&apos;s Day-0 cumulative return will differ slightly — the gap is included in one and
          excluded in the other, and each is labeled accordingly.
        </p>
      </Section>

      <Section title="Benchmark & Excess Return">
        <p>
          The benchmark (SPY by default) return over a given window is a simple close-to-close return
          measured over the same trading-day offsets as the stock&apos;s holding period — a simplification
          that does not replicate the stock&apos;s intraday entry-gap timing. Excess return is simply:
        </p>
        <Formula>{`Excess Return = Asset Return − Benchmark Return`}</Formula>
      </Section>

      <Section title="Strategy Builder: Event-Level vs. Portfolio-Level">
        <p>
          <strong className="text-ink-primary">Event-level</strong> performance treats every matching
          earnings event as one independent observation and summarizes the distribution of its returns.
          It answers &quot;what did the typical trade look like?&quot; — it is <em>not</em> what a real
          portfolio would have earned, because holding periods for different events routinely overlap in
          calendar time.
        </p>
        <p>
          <strong className="text-ink-primary">Portfolio-level</strong> performance avoids that problem by
          bucketing trades into non-overlapping calendar windows sized to the holding period (e.g. ~28
          calendar days for a 20-trading-day strategy). All trades whose earnings date falls in a bucket
          are equal-weighted and averaged into that bucket&apos;s period return, and buckets are then
          compounded sequentially into a single equity curve — modeling a portfolio that rebalances once
          per holding period. This is a simplification (a real desk might scale position count or
          rebalance continuously), documented here rather than hidden.
        </p>
      </Section>

      <Section title="Sharpe Ratio">
        <Formula>{`Sharpe = (mean(periodic excess return) / stdDev(periodic excess return)) × √(periods per year)`}</Formula>
        <p>
          Computed on the portfolio-level periodic return series described above —{" "}
          <strong className="text-ink-primary">never on raw, overlapping per-event returns.</strong>{" "}
          Treating overlapping-in-time trades as independent samples understates volatility and inflates
          the ratio; this is a common and material error in naive backtests. Returns <code>null</code>{" "}
          when fewer than 2 rebalance periods exist or volatility is exactly zero.
        </p>
      </Section>

      <Section title="Maximum Drawdown">
        <p>
          The largest peak-to-trough decline in the portfolio-level equity curve, expressed as a negative
          percentage. Computed by tracking the running peak and the worst drawdown from that peak at every
          point along the curve — not just the endpoints.
        </p>
      </Section>

      <Section title="Win Rate, Median, Percentiles">
        <p>
          Win rate is the fraction of returns strictly greater than zero (exactly zero does not count as a
          win). Percentiles use linear interpolation between order statistics (matching common statistical
          software defaults).
        </p>
      </Section>

      <Section title="Annualized Return">
        <p>
          Annualizing a return observed over a very short window produces an absurd, misleading figure (a
          +2% return over 3 days does not mean +200%+ per year). Annualized return is only shown when the
          portfolio&apos;s elapsed history spans at least 60 calendar days; otherwise the UI explicitly
          says &quot;Insufficient history&quot; rather than displaying a number.
        </p>
      </Section>

      <Section title="Statistical Limitations">
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="text-ink-primary">Sample size:</strong> Any result computed from fewer than
            10 events is flagged with a prominent warning. This is a UX threshold, not a formal
            significance test — small samples are still shown, because this is a research tool, but never
            silently.
          </li>
          <li>
            <strong className="text-ink-primary">Survivorship bias:</strong> The demo dataset only
            includes 20 large, currently-listed companies. A real production dataset should include
            delisted, acquired, and bankrupt companies to avoid overstating historical returns.
          </li>
          <li>
            <strong className="text-ink-primary">Trading calendar:</strong> A simple Monday–Friday
            calendar is used, with no market-holiday calendar. Applied identically to both the stock and
            the benchmark, so it does not bias relative/excess returns — only the exact calendar-date
            mapping of trading-day offsets.
          </li>
          <li>
            <strong className="text-ink-primary">Overlapping trades:</strong> See &quot;Event-Level vs.
            Portfolio-Level&quot; above.
          </li>
          <li>
            <strong className="text-ink-primary">No transaction costs or slippage:</strong> All returns
            are gross of commissions, spread, market impact, and financing costs.
          </li>
        </ul>
      </Section>

      <Section title="Demo Data Limitations">
        <p>
          Every earnings event on this site is <strong className="text-status-warning">synthetically
          generated</strong>, not real historical market data. Prices follow a seeded random walk
          correlated with a synthetic SPY benchmark via a per-company beta; each earnings event injects a
          price reaction sized by a simple factor model on EPS surprise, revenue surprise, and guidance,
          plus idiosyncratic noise — so surprises and returns are correlated but not deterministic,
          similar in spirit to (but not a fit of) real markets. See{" "}
          <code>services/demo/demoDataset.ts</code> in the source for the full generation model. The
          architecture is designed so this can be swapped for a real market-data vendor without touching
          any analytics or UI code — see the About page and README.
        </p>
      </Section>
    </div>
  );
}
