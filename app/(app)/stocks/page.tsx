import type { Metadata } from "next";
import Link from "next/link";
import { getAllCompanies } from "@/lib/db/queries";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Stock Explorer",
  description: "Search a company to see its full historical earnings-event history and reaction charts.",
};

export default async function StockExplorerIndexPage() {
  const companies = await getAllCompanies();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Stock Explorer</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Select a company to see its full historical earnings-event history and reaction charts.
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-hairline sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
          {companies.map((c) => (
            <Link
              key={c.ticker}
              href={`/stocks/${c.ticker}`}
              className="flex items-center justify-between px-4 py-3 transition-colors hover:bg-surface-raised"
            >
              <div>
                <div className="font-semibold text-ink-primary">{c.ticker}</div>
                <div className="text-xs text-ink-muted">{c.companyName}</div>
              </div>
              <div className="text-right text-xs text-ink-secondary">
                {c.sector}
                <div className="text-ink-muted">{c.industry}</div>
              </div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
