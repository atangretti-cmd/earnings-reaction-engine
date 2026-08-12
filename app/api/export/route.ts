import { getFilteredEvents } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { toCsv } from "@/lib/utils/csv";
import { withApiErrorHandling } from "@/lib/api/errors";
import { checkRateLimit, getClientIdentifier } from "@/lib/api/rateLimit";
import type { EarningsEventRecord } from "@/types/earnings";

export const dynamic = "force-dynamic";

const EXPORT_COLUMNS: (keyof EarningsEventRecord)[] = [
  "ticker",
  "companyName",
  "sector",
  "industry",
  "earningsDate",
  "earningsReleaseTime",
  "fiscalQuarter",
  "fiscalYear",
  "marketCapAtEarnings",
  "actualEps",
  "estimatedEps",
  "epsSurprisePercent",
  "actualRevenue",
  "estimatedRevenue",
  "revenueSurprisePercent",
  "guidanceStatus",
  "nextDayReturn",
  "fiveDayReturn",
  "twentyDayReturn",
  "sixtyDayReturn",
  "benchmarkTicker",
  "nextDayExcessReturn",
  "fiveDayExcessReturn",
  "twentyDayExcessReturn",
  "sixtyDayExcessReturn",
  "dataSource",
];

const MAX_EXPORT_ROWS = 5000;

export const GET = withApiErrorHandling(async (request: Request) => {
  const rateLimit = await checkRateLimit(getClientIdentifier(request));
  if (!rateLimit.allowed) {
    return new Response(JSON.stringify({ error: "Too many requests" }), {
      status: 429,
      headers: { "Content-Type": "application/json" },
    });
  }

  const url = new URL(request.url);
  const searchParams: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    searchParams[key] = value;
  });
  const filters = parseFilters(searchParams);

  const events = await getFilteredEvents(filters, {
    take: MAX_EXPORT_ROWS,
    orderBy: "earningsDateDesc",
  });

  const csv = toCsv(events, EXPORT_COLUMNS);
  const body = `﻿${csv}`; // BOM so Excel opens UTF-8 correctly

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="earnings-reaction-engine-export.csv"`,
      "Cache-Control": "no-store",
    },
  });
});
