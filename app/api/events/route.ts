import { NextResponse } from "next/server";
import { getFilteredEvents, getFilteredEventsCount } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { withApiErrorHandling } from "@/lib/api/errors";
import { checkRateLimit, getClientIdentifier } from "@/lib/api/rateLimit";

export const dynamic = "force-dynamic";

const MAX_PAGE_SIZE = 500;

export const GET = withApiErrorHandling(async (request: Request) => {
  const rateLimit = await checkRateLimit(getClientIdentifier(request));
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const url = new URL(request.url);
  const searchParams: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    searchParams[key] = value;
  });

  const filters = parseFilters(searchParams);

  const pageParam = Number(url.searchParams.get("page") ?? "1");
  const pageSizeParam = Number(url.searchParams.get("pageSize") ?? "100");
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;
  const pageSize =
    Number.isFinite(pageSizeParam) && pageSizeParam > 0
      ? Math.min(Math.floor(pageSizeParam), MAX_PAGE_SIZE)
      : 100;

  const [events, total] = await Promise.all([
    getFilteredEvents(filters, { take: pageSize, skip: (page - 1) * pageSize }),
    getFilteredEventsCount(filters),
  ]);

  return NextResponse.json({
    events,
    pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
});
