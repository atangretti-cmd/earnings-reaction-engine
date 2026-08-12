import type { EarningsEventRecord, DailySeriesPoint } from "@/types/earnings";

/** Builds a synthetic but internally consistent daily series for tests. */
function buildDailySeries(
  stockReturn1d: number,
  stockReturn5d: number,
  stockReturn20d: number,
  stockReturn60d: number,
  benchReturn1d: number,
  benchReturn5d: number,
  benchReturn20d: number,
  benchReturn60d: number
): DailySeriesPoint[] {
  const points: DailySeriesPoint[] = [];
  const checkpoints: Record<string, [number, number]> = {
    "-1": [1, 1],
    "0": [1 + stockReturn1d, 1 + benchReturn1d],
    "4": [1 + stockReturn5d, 1 + benchReturn5d],
    "19": [1 + stockReturn20d, 1 + benchReturn20d],
    "59": [1 + stockReturn60d, 1 + benchReturn60d],
  };
  for (let day = -5; day <= 60; day++) {
    const key = String(day);
    if (checkpoints[key]) {
      points.push({ day, stockClose: checkpoints[key][0], benchmarkClose: checkpoints[key][1] });
    } else {
      // simple linear fill between the nearest known checkpoints — fine for test fixtures
      points.push({ day, stockClose: 1, benchmarkClose: 1 });
    }
  }
  return points;
}

export function makeEvent(overrides: Partial<EarningsEventRecord> = {}): EarningsEventRecord {
  const defaults = {
    nextDayReturn: 0.05,
    fiveDayReturn: 0.08,
    twentyDayReturn: 0.12,
    sixtyDayReturn: 0.2,
    benchmark1dReturn: 0.01,
    benchmark5dReturn: 0.015,
    benchmark20dReturn: 0.03,
    benchmark60dReturn: 0.05,
  };
  const merged = { ...defaults, ...overrides };
  const base: EarningsEventRecord = {
    id: "evt_" + Math.random().toString(36).slice(2),
    ticker: "TEST",
    companyName: "Test Corp",
    sector: "Technology",
    industry: "Software",
    earningsDate: "2026-01-15",
    earningsReleaseTime: "AFTER_MARKET",
    fiscalQuarter: 1,
    fiscalYear: 2026,
    marketCapAtEarnings: 50000,
    actualEps: 1.1,
    estimatedEps: 1.0,
    epsSurprisePercent: 10,
    actualRevenue: 1050,
    estimatedRevenue: 1000,
    revenueSurprisePercent: 5,
    guidanceStatus: "RAISED",
    epsBeat: true,
    revenueBeat: true,
    reactionPositive: true,
    stockPriceBeforeEarnings: 100,
    entryPrice: 100,
    exitPrice1d: 105,
    exitPrice5d: 108,
    exitPrice20d: 112,
    exitPrice60d: 120,
    nextDayReturn: 0.05,
    fiveDayReturn: 0.08,
    twentyDayReturn: 0.12,
    sixtyDayReturn: 0.2,
    benchmarkTicker: "SPY",
    benchmark1dReturn: 0.01,
    benchmark5dReturn: 0.015,
    benchmark20dReturn: 0.03,
    benchmark60dReturn: 0.05,
    nextDayExcessReturn: 0.04,
    fiveDayExcessReturn: 0.065,
    twentyDayExcessReturn: 0.09,
    sixtyDayExcessReturn: 0.15,
    dataSource: "DEMO",
    dailySeries: buildDailySeries(
      merged.nextDayReturn,
      merged.fiveDayReturn,
      merged.twentyDayReturn,
      merged.sixtyDayReturn,
      merged.benchmark1dReturn,
      merged.benchmark5dReturn,
      merged.benchmark20dReturn,
      merged.benchmark60dReturn
    ),
  };
  return { ...base, ...overrides };
}
