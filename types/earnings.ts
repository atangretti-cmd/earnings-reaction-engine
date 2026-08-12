import type { EarningsTiming, GuidanceStatus, DataSource } from "@prisma/client";

export type { EarningsTiming, GuidanceStatus, DataSource };

/** One point in a per-event daily price series (relative trading day, day 0 = entry day). */
export interface DailySeriesPoint {
  day: number;
  stockClose: number;
  benchmarkClose: number;
}

/**
 * Flat shape used throughout the analytics layer. Deliberately independent of
 * the Prisma-generated type so analytics functions stay pure and unit-testable
 * without a database connection.
 */
export interface EarningsEventRecord {
  id: string;
  ticker: string;
  companyName: string;
  sector: string;
  industry: string;

  earningsDate: string; // ISO date
  earningsReleaseTime: EarningsTiming;
  fiscalQuarter: number;
  fiscalYear: number;
  marketCapAtEarnings: number;

  actualEps: number | null;
  estimatedEps: number | null;
  epsSurprisePercent: number | null;

  actualRevenue: number | null;
  estimatedRevenue: number | null;
  revenueSurprisePercent: number | null;

  guidanceStatus: GuidanceStatus;
  epsBeat: boolean | null;
  revenueBeat: boolean | null;
  reactionPositive: boolean;

  stockPriceBeforeEarnings: number;
  entryPrice: number;
  exitPrice1d: number;
  exitPrice5d: number;
  exitPrice20d: number;
  exitPrice60d: number;

  nextDayReturn: number;
  fiveDayReturn: number;
  twentyDayReturn: number;
  sixtyDayReturn: number;

  benchmarkTicker: string;
  benchmark1dReturn: number;
  benchmark5dReturn: number;
  benchmark20dReturn: number;
  benchmark60dReturn: number;

  nextDayExcessReturn: number;
  fiveDayExcessReturn: number;
  twentyDayExcessReturn: number;
  sixtyDayExcessReturn: number;

  dataSource: DataSource;
  dailySeries: DailySeriesPoint[];
}

export type HoldingPeriod = "1d" | "5d" | "20d" | "60d";

export const HOLDING_PERIOD_LABELS: Record<HoldingPeriod, string> = {
  "1d": "1 Trading Day",
  "5d": "5 Trading Days",
  "20d": "20 Trading Days",
  "60d": "60 Trading Days",
};

export const HOLDING_PERIOD_TRADING_DAYS: Record<HoldingPeriod, number> = {
  "1d": 1,
  "5d": 5,
  "20d": 20,
  "60d": 60,
};

export function returnField(period: HoldingPeriod): keyof EarningsEventRecord {
  return {
    "1d": "nextDayReturn",
    "5d": "fiveDayReturn",
    "20d": "twentyDayReturn",
    "60d": "sixtyDayReturn",
  }[period] as keyof EarningsEventRecord;
}

export function excessReturnField(period: HoldingPeriod): keyof EarningsEventRecord {
  return {
    "1d": "nextDayExcessReturn",
    "5d": "fiveDayExcessReturn",
    "20d": "twentyDayExcessReturn",
    "60d": "sixtyDayExcessReturn",
  }[period] as keyof EarningsEventRecord;
}

export function benchmarkReturnField(period: HoldingPeriod): keyof EarningsEventRecord {
  return {
    "1d": "benchmark1dReturn",
    "5d": "benchmark5dReturn",
    "20d": "benchmark20dReturn",
    "60d": "benchmark60dReturn",
  }[period] as keyof EarningsEventRecord;
}
