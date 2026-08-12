import type { Metadata } from "next";
import Link from "next/link";
import { getFilteredEvents, getFilteredEventsCount, getDistinctSectors, getDistinctIndustries } from "@/lib/db/queries";
import { parseFilters, filtersToSearchParams } from "@/types/filters";
import type { QueryOptions } from "@/lib/db/queries";
import { FilterBar } from "@/components/filters/FilterBar";
import { SortSelect } from "@/components/filters/SortSelect";
import { PaginationControls } from "@/components/filters/PaginationControls";
import { Card } from "@/components/ui/Card";
import { GuidanceBadge } from "@/components/ui/Badge";
import { formatDate, formatPercent, formatPercentValue } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Earnings Database",
  description: "Sortable, filterable, exportable table of every historical earnings event in the dataset.",
};

const PAGE_SIZE = 50;

function isOrderBy(v: string | undefined): v is QueryOptions["orderBy"] {
  return v === "earningsDateDesc" || v === "earningsDateAsc" || v === "epsSurpriseDesc" || v === "nextDayReturnDesc";
}

export default async function DatabasePage({ searchParams }: PageProps<"/database">) {
  const resolvedParams = await searchParams;
  const rawParams = resolvedParams as Record<string, string | string[] | undefined>;
  const filters = parseFilters(rawParams);

  const orderByParam = Array.isArray(rawParams.orderBy) ? rawParams.orderBy[0] : rawParams.orderBy;
  const orderBy = isOrderBy(orderByParam) ? orderByParam : "earningsDateDesc";
  const pageParam = Array.isArray(rawParams.page) ? rawParams.page[0] : rawParams.page;
  const page = Math.max(1, Number(pageParam) || 1);

  const [events, total, sectors, industries] = await Promise.all([
    getFilteredEvents(filters, { take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE, orderBy }),
    getFilteredEventsCount(filters),
    getDistinctSectors(),
    getDistinctIndustries(),
  ]);

  const exportQuery = filtersToSearchParams(filters).toString();
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-ink-primary">Earnings Database</h1>
          <p className="mt-1 text-sm text-ink-secondary">{total.toLocaleString()} earnings events on file.</p>
        </div>
        <a
          href={`/api/export${exportQuery ? `?${exportQuery}` : ""}`}
          className="rounded-md border border-hairline px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:border-series-1 hover:text-series-1"
        >
          Export CSV
        </a>
      </div>

      <FilterBar sectors={sectors} industries={industries} preserveParams={["orderBy", "page"]} />

      <div className="flex justify-end">
        <SortSelect />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-sm">
            <thead>
              <tr className="border-b border-hairline text-left text-[11px] uppercase tracking-wide text-ink-muted">
                <th className="px-3 py-2 font-medium">Ticker</th>
                <th className="px-3 py-2 font-medium">Company</th>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">EPS Surprise</th>
                <th className="px-3 py-2 font-medium">Revenue Surprise</th>
                <th className="px-3 py-2 font-medium">Guidance</th>
                <th className="px-3 py-2 font-medium">1D</th>
                <th className="px-3 py-2 font-medium">5D</th>
                <th className="px-3 py-2 font-medium">20D</th>
                <th className="px-3 py-2 font-medium">60D</th>
                <th className="px-3 py-2 font-medium">SPY Excess (1D)</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id} className="border-b border-hairline last:border-0 hover:bg-surface-raised">
                  <td className="px-3 py-2">
                    <Link href={`/stocks/${e.ticker}`} className="font-semibold text-series-1 hover:underline">
                      {e.ticker}
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-ink-secondary">{e.companyName}</td>
                  <td className="px-3 py-2 text-ink-secondary">{formatDate(e.earningsDate)}</td>
                  <td className={`px-3 py-2 tabular-nums ${(e.epsSurprisePercent ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                    {formatPercentValue(e.epsSurprisePercent)}
                  </td>
                  <td className={`px-3 py-2 tabular-nums ${(e.revenueSurprisePercent ?? 0) >= 0 ? "text-status-good" : "text-status-critical"}`}>
                    {formatPercentValue(e.revenueSurprisePercent)}
                  </td>
                  <td className="px-3 py-2">
                    <GuidanceBadge status={e.guidanceStatus} />
                  </td>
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
        <PaginationControls page={page} totalPages={totalPages} />
      </Card>
    </div>
  );
}
