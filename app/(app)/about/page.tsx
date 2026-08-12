import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "What the Earnings Reaction Engine is, why it exists, the technology behind it, and its limitations.",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-hairline pb-6 last:border-0">
      <h2 className="text-base font-semibold text-ink-primary">{title}</h2>
      <div className="mt-2 space-y-3 text-sm leading-relaxed text-ink-secondary">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">About</h1>
      </div>

      <Section title="Purpose">
        <p>
          Earnings Reaction Engine is an earnings-event research and historical backtesting platform. It
          exists to answer questions like &quot;what historically happens when a technology company beats
          revenue estimates by more than 5%?&quot; or &quot;does raising guidance matter more than beating
          EPS?&quot; — quantitatively, across a structured dataset of earnings events, rather than
          anecdotally.
        </p>
        <p className="font-medium text-status-warning">
          It is a historical research tool, not a prediction engine or investment recommendation.
        </p>
      </Section>

      <Section title="Why Earnings-Event Analysis Matters">
        <p>
          Earnings announcements are one of the highest-information-density, highest-volatility events in
          public markets — a single release can move a stock more in one session than months of ordinary
          trading. Understanding how surprises, guidance changes, and market conditions have historically
          combined to produce price reactions is a foundational skill in equity research, and the kind of
          structured, reproducible analysis this platform automates is exactly what a research analyst
          would otherwise build by hand in a spreadsheet.
        </p>
      </Section>

      <Section title="Methodology">
        <p>
          Every calculation — EPS/revenue surprise, return and excess-return formulas, earnings-timing
          rules, Sharpe ratio, max drawdown, event-level vs. portfolio-level strategy performance — is
          documented in full on the{" "}
          <Link href="/methodology" className="text-series-1 hover:underline">
            Methodology page
          </Link>
          , including the assumptions and limitations behind each one.
        </p>
      </Section>

      <Section title="Technology Stack">
        <ul className="list-disc space-y-1 pl-5">
          <li>Next.js 16 (App Router) + React 19 + TypeScript</li>
          <li>Tailwind CSS v4</li>
          <li>PostgreSQL + Prisma ORM</li>
          <li>Recharts for all data visualization</li>
          <li>Zod for runtime input/data validation</li>
          <li>Vitest for the financial-logic test suite</li>
          <li>Deployed on Vercel, database hosted on a managed PostgreSQL provider (e.g. Neon)</li>
        </ul>
      </Section>

      <Section title="Data & Limitations">
        <p>
          The dataset shipped with this project is entirely{" "}
          <strong className="text-status-warning">synthetic demo data</strong> — 20 large-cap companies,
          160+ generated earnings events, clearly labeled throughout the UI. It is designed to exercise
          every feature realistically (including edge cases like zero or negative EPS estimates and
          missing data) but must never be mistaken for real historical market data. The codebase is
          architected around swappable data-provider interfaces (see{" "}
          <code className="text-ink-primary">services/</code> in the source) specifically so a real
          market-data vendor can be plugged in later without touching the analytics or UI layers. See the{" "}
          <Link href="/methodology" className="text-series-1 hover:underline">
            Methodology page
          </Link>{" "}
          for the full list of statistical and data-quality limitations.
        </p>
      </Section>

      <Section title="About the Author">
        <div className="rounded-lg border border-hairline bg-surface p-4 text-sm text-ink-muted">
          <p>
            Built by <span className="text-ink-primary">Adrian Tangretti</span> — finance + software
            engineering project.
          </p>
          <p className="mt-2 space-x-3">
            <span className="text-ink-primary">GitHub:</span>{" "}
            <a
              href="https://github.com/atangretti-cmd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-series-1 hover:underline"
            >
              github.com/atangretti-cmd
            </a>
            <span className="mx-2">·</span>
            <span className="text-ink-primary">LinkedIn:</span>{" "}
            <a
              href="https://www.linkedin.com/in/adrian-tangretti-1806723ab"
              target="_blank"
              rel="noopener noreferrer"
              className="text-series-1 hover:underline"
            >
              linkedin.com/in/adrian-tangretti
            </a>
          </p>
        </div>
      </Section>
    </div>
  );
}
