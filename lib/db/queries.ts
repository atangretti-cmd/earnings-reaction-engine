import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import type { EventFilters } from "@/types/filters";
import type { EarningsEventRecord, DailySeriesPoint } from "@/types/earnings";

type EventWithCompany = Prisma.EarningsEventGetPayload<{ include: { company: true } }>;

export function mapEventToRecord(row: EventWithCompany): EarningsEventRecord {
  return {
    id: row.id,
    ticker: row.company.ticker,
    companyName: row.company.companyName,
    sector: row.company.sector,
    industry: row.company.industry,

    earningsDate: row.earningsDate.toISOString().slice(0, 10),
    earningsReleaseTime: row.earningsReleaseTime,
    fiscalQuarter: row.fiscalQuarter,
    fiscalYear: row.fiscalYear,
    marketCapAtEarnings: row.marketCapAtEarnings,

    actualEps: row.actualEps,
    estimatedEps: row.estimatedEps,
    epsSurprisePercent: row.epsSurprisePercent,

    actualRevenue: row.actualRevenue,
    estimatedRevenue: row.estimatedRevenue,
    revenueSurprisePercent: row.revenueSurprisePercent,

    guidanceStatus: row.guidanceStatus,
    epsBeat: row.epsBeat,
    revenueBeat: row.revenueBeat,
    reactionPositive: row.reactionPositive,

    stockPriceBeforeEarnings: row.stockPriceBeforeEarnings,
    entryPrice: row.entryPrice,
    exitPrice1d: row.exitPrice1d,
    exitPrice5d: row.exitPrice5d,
    exitPrice20d: row.exitPrice20d,
    exitPrice60d: row.exitPrice60d,

    nextDayReturn: row.nextDayReturn,
    fiveDayReturn: row.fiveDayReturn,
    twentyDayReturn: row.twentyDayReturn,
    sixtyDayReturn: row.sixtyDayReturn,

    benchmarkTicker: row.benchmarkTicker,
    benchmark1dReturn: row.benchmark1dReturn,
    benchmark5dReturn: row.benchmark5dReturn,
    benchmark20dReturn: row.benchmark20dReturn,
    benchmark60dReturn: row.benchmark60dReturn,

    nextDayExcessReturn: row.nextDayExcessReturn,
    fiveDayExcessReturn: row.fiveDayExcessReturn,
    twentyDayExcessReturn: row.twentyDayExcessReturn,
    sixtyDayExcessReturn: row.sixtyDayExcessReturn,

    dataSource: row.dataSource,
    dailySeries: row.dailySeries as unknown as DailySeriesPoint[],
  };
}

export function buildWhereClause(filters: EventFilters): Prisma.EarningsEventWhereInput {
  const where: Prisma.EarningsEventWhereInput = {};
  const company: Prisma.CompanyWhereInput = {};

  if (filters.ticker) company.ticker = filters.ticker;
  if (filters.company) company.companyName = { contains: filters.company, mode: "insensitive" };
  if (filters.sector) company.sector = filters.sector;
  if (filters.industry) company.industry = filters.industry;
  if (Object.keys(company).length > 0) where.company = { is: company };

  if (filters.marketCapMin !== undefined || filters.marketCapMax !== undefined) {
    where.marketCapAtEarnings = {
      ...(filters.marketCapMin !== undefined ? { gte: filters.marketCapMin } : {}),
      ...(filters.marketCapMax !== undefined ? { lte: filters.marketCapMax } : {}),
    };
  }

  if (filters.dateFrom || filters.dateTo) {
    where.earningsDate = {
      ...(filters.dateFrom ? { gte: new Date(filters.dateFrom) } : {}),
      ...(filters.dateTo ? { lte: new Date(filters.dateTo) } : {}),
    };
  }

  if (filters.fiscalYear !== undefined) where.fiscalYear = filters.fiscalYear;

  if (filters.epsSurpriseMin !== undefined || filters.epsSurpriseMax !== undefined) {
    where.epsSurprisePercent = {
      ...(filters.epsSurpriseMin !== undefined ? { gte: filters.epsSurpriseMin } : {}),
      ...(filters.epsSurpriseMax !== undefined ? { lte: filters.epsSurpriseMax } : {}),
    };
  }

  if (filters.revenueSurpriseMin !== undefined || filters.revenueSurpriseMax !== undefined) {
    where.revenueSurprisePercent = {
      ...(filters.revenueSurpriseMin !== undefined ? { gte: filters.revenueSurpriseMin } : {}),
      ...(filters.revenueSurpriseMax !== undefined ? { lte: filters.revenueSurpriseMax } : {}),
    };
  }

  if (filters.guidanceStatus) {
    where.guidanceStatus = filters.guidanceStatus as Prisma.EnumGuidanceStatusFilter["equals"];
  }

  if (filters.reaction === "positive") where.reactionPositive = true;
  if (filters.reaction === "negative") where.reactionPositive = false;

  if (filters.epsResult === "beat") where.epsBeat = true;
  if (filters.epsResult === "miss") where.epsBeat = false;

  if (filters.revenueResult === "beat") where.revenueBeat = true;
  if (filters.revenueResult === "miss") where.revenueBeat = false;

  return where;
}

export interface QueryOptions {
  take?: number;
  skip?: number;
  orderBy?: "earningsDateDesc" | "earningsDateAsc" | "epsSurpriseDesc" | "nextDayReturnDesc";
}

function resolveOrderBy(orderBy?: QueryOptions["orderBy"]): Prisma.EarningsEventOrderByWithRelationInput {
  switch (orderBy) {
    case "earningsDateAsc":
      return { earningsDate: "asc" };
    case "epsSurpriseDesc":
      return { epsSurprisePercent: "desc" };
    case "nextDayReturnDesc":
      return { nextDayReturn: "desc" };
    case "earningsDateDesc":
    default:
      return { earningsDate: "desc" };
  }
}

export async function getFilteredEvents(
  filters: EventFilters,
  options: QueryOptions = {}
): Promise<EarningsEventRecord[]> {
  const rows = await prisma.earningsEvent.findMany({
    where: buildWhereClause(filters),
    include: { company: true },
    orderBy: resolveOrderBy(options.orderBy),
    take: options.take,
    skip: options.skip,
  });
  return rows.map(mapEventToRecord);
}

export async function getFilteredEventsCount(filters: EventFilters): Promise<number> {
  return prisma.earningsEvent.count({ where: buildWhereClause(filters) });
}

export async function getEventsForTicker(ticker: string): Promise<EarningsEventRecord[]> {
  const rows = await prisma.earningsEvent.findMany({
    where: { company: { is: { ticker: ticker.toUpperCase() } } },
    include: { company: true },
    orderBy: { earningsDate: "asc" },
  });
  return rows.map(mapEventToRecord);
}

export async function getCompanyByTicker(ticker: string) {
  return prisma.company.findUnique({ where: { ticker: ticker.toUpperCase() } });
}

export async function getAllCompanies() {
  return prisma.company.findMany({ orderBy: { ticker: "asc" } });
}

export async function getDistinctSectors(): Promise<string[]> {
  const rows = await prisma.company.findMany({
    select: { sector: true },
    distinct: ["sector"],
    orderBy: { sector: "asc" },
  });
  return rows.map((r) => r.sector);
}

export async function getDistinctIndustries(): Promise<string[]> {
  const rows = await prisma.company.findMany({
    select: { industry: true },
    distinct: ["industry"],
    orderBy: { industry: "asc" },
  });
  return rows.map((r) => r.industry);
}

export async function getDatasetMeta() {
  const [eventCount, companyCount, dateRange] = await Promise.all([
    prisma.earningsEvent.count(),
    prisma.company.count(),
    prisma.earningsEvent.aggregate({
      _min: { earningsDate: true },
      _max: { earningsDate: true },
    }),
  ]);
  return {
    eventCount,
    companyCount,
    earliestDate: dateRange._min.earningsDate,
    latestDate: dateRange._max.earningsDate,
  };
}
