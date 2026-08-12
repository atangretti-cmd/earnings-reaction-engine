import type { EarningsEventRecord, HoldingPeriod } from "@/types/earnings";
import { returnField, excessReturnField, HOLDING_PERIOD_TRADING_DAYS } from "@/types/earnings";
import { mean, median, stdDev, percentile, winRate, summarizeSample } from "./stats";
import { calculateSharpeRatio, calculateMaxDrawdown, calculateAnnualizedReturn } from "./risk";
import { compoundReturns } from "./returns";

export interface EventLevelPerformance {
  n: number;
  avgReturn: number | null;
  medianReturn: number | null;
  stdDevReturn: number | null;
  winRate: number | null;
  p25: number | null;
  p75: number | null;
  avgExcessReturn: number | null;
  avgBenchmarkReturn: number | null;
  bestEvent: { ticker: string; earningsDate: string; return: number } | null;
  worstEvent: { ticker: string; earningsDate: string; return: number } | null;
}

export interface PortfolioBucket {
  periodStart: string; // ISO date
  tradeCount: number;
  periodReturn: number; // equal-weighted average return of trades entering this bucket
  cumulativeEquity: number; // starts at 1.0
}

export interface PortfolioLevelPerformance {
  buckets: PortfolioBucket[];
  totalReturn: number | null;
  annualizedReturn: number | null;
  sharpeRatio: number | null;
  maxDrawdown: number | null;
  numRebalancePeriods: number;
}

export interface StrategyResult {
  holdingPeriod: HoldingPeriod;
  eventLevel: EventLevelPerformance;
  portfolioLevel: PortfolioLevelPerformance;
  trades: Array<{
    id: string;
    ticker: string;
    companyName: string;
    earningsDate: string;
    entryPrice: number;
    exitPrice: number;
    return: number;
    excessReturn: number;
  }>;
}

/**
 * EVENT-LEVEL performance: treats each earnings event as one independent
 * observation and summarizes the distribution of its returns. This answers
 * "if I had taken every one of these trades, what did the typical trade look
 * like?" — it does NOT represent what a single real portfolio would have
 * earned, because holding periods for different events frequently overlap
 * in calendar time (see PORTFOLIO-LEVEL below for that).
 */
function computeEventLevel(
  events: EarningsEventRecord[],
  period: HoldingPeriod
): EventLevelPerformance {
  const retField = returnField(period);
  const excessField = excessReturnField(period);

  const returns: number[] = [];
  const excessReturns: number[] = [];
  let best: EventLevelPerformance["bestEvent"] = null;
  let worst: EventLevelPerformance["worstEvent"] = null;

  for (const event of events) {
    const ret = event[retField] as number;
    const excess = event[excessField] as number;
    returns.push(ret);
    excessReturns.push(excess);

    if (!best || ret > best.return) {
      best = { ticker: event.ticker, earningsDate: event.earningsDate, return: ret };
    }
    if (!worst || ret < worst.return) {
      worst = { ticker: event.ticker, earningsDate: event.earningsDate, return: ret };
    }
  }

  const summary = summarizeSample(returns);

  return {
    n: summary.n,
    avgReturn: summary.mean,
    medianReturn: summary.median,
    stdDevReturn: summary.stdDev,
    winRate: summary.winRate,
    p25: summary.p25,
    p75: summary.p75,
    avgExcessReturn: mean(excessReturns),
    avgBenchmarkReturn:
      returns.length > 0 && excessReturns.length === returns.length
        ? mean(returns.map((r, i) => r - excessReturns[i]))
        : null,
    bestEvent: best,
    worstEvent: worst,
  };
}

/**
 * PORTFOLIO-LEVEL performance: builds a single, non-overlapping return
 * series so returns can be legitimately compounded, and so Sharpe ratio /
 * max drawdown / annualized return are computed on a real equity curve
 * instead of double-counting overlapping capital.
 *
 * Method: trades are grouped into non-overlapping calendar buckets sized to
 * the holding period (e.g. for a 20-trading-day strategy, buckets are ~28
 * calendar days wide). All trades whose earnings date falls in a bucket are
 * equal-weighted and averaged into that bucket's period return — modeling a
 * portfolio that rebalances once per holding period and splits capital
 * evenly across whatever signals fired in that window. Buckets are then
 * compounded sequentially into an equity curve.
 *
 * This is a simplification (a real desk might scale position count, use
 * intra-period rebalancing, etc.) — documented on the Methodology page.
 */
function computePortfolioLevel(
  events: EarningsEventRecord[],
  period: HoldingPeriod
): PortfolioLevelPerformance {
  if (events.length === 0) {
    return {
      buckets: [],
      totalReturn: null,
      annualizedReturn: null,
      sharpeRatio: null,
      maxDrawdown: null,
      numRebalancePeriods: 0,
    };
  }

  const retField = returnField(period);
  const holdingTradingDays = HOLDING_PERIOD_TRADING_DAYS[period];
  // Approximate trading-day bucket width in calendar days (5 trading days ≈ 7 calendar days)
  const bucketCalendarDays = Math.ceil(holdingTradingDays * (7 / 5));

  const sorted = [...events].sort(
    (a, b) => new Date(a.earningsDate).getTime() - new Date(b.earningsDate).getTime()
  );

  const firstDate = new Date(sorted[0].earningsDate).getTime();
  const bucketMs = bucketCalendarDays * 24 * 60 * 60 * 1000;

  const bucketMap = new Map<number, number[]>();
  for (const event of sorted) {
    const t = new Date(event.earningsDate).getTime();
    const bucketIndex = Math.floor((t - firstDate) / bucketMs);
    const arr = bucketMap.get(bucketIndex) ?? [];
    arr.push(event[retField] as number);
    bucketMap.set(bucketIndex, arr);
  }

  const sortedBucketIndices = [...bucketMap.keys()].sort((a, b) => a - b);
  const buckets: PortfolioBucket[] = [];
  let equity = 1;

  for (const idx of sortedBucketIndices) {
    const returns = bucketMap.get(idx)!;
    const periodReturn = mean(returns)!;
    equity *= 1 + periodReturn;
    buckets.push({
      periodStart: new Date(firstDate + idx * bucketMs).toISOString().slice(0, 10),
      tradeCount: returns.length,
      periodReturn,
      cumulativeEquity: equity,
    });
  }

  const periodicReturns = buckets.map((b) => b.periodReturn);
  const totalReturn = compoundReturns(periodicReturns);
  // Capital in the LAST bucket stays deployed for a full holding period after
  // its entry, not just until the last trade's entry date — so elapsed time
  // must extend through the end of the last bucket's window, not stop at the
  // last entry date. Omitting this understates elapsed time and inflates the
  // annualized return.
  const lastBucketIndex = sortedBucketIndices[sortedBucketIndices.length - 1];
  const elapsedMs = (lastBucketIndex + 1) * bucketMs;
  const elapsedCalendarDays = Math.max(1, Math.round(elapsedMs / (24 * 60 * 60 * 1000)));

  const periodsPerYear = 365 / bucketCalendarDays;

  return {
    buckets,
    totalReturn,
    annualizedReturn: calculateAnnualizedReturn(totalReturn, elapsedCalendarDays),
    sharpeRatio: calculateSharpeRatio(periodicReturns, 0, periodsPerYear),
    maxDrawdown: calculateMaxDrawdown([1, ...buckets.map((b) => b.cumulativeEquity)]),
    numRebalancePeriods: buckets.length,
  };
}

export function calculateStrategyPerformance(
  events: EarningsEventRecord[],
  period: HoldingPeriod
): StrategyResult {
  const retField = returnField(period);
  const excessField = excessReturnField(period);

  return {
    holdingPeriod: period,
    eventLevel: computeEventLevel(events, period),
    portfolioLevel: computePortfolioLevel(events, period),
    trades: events
      .map((e) => ({
        id: e.id,
        ticker: e.ticker,
        companyName: e.companyName,
        earningsDate: e.earningsDate,
        entryPrice: e.entryPrice,
        exitPrice:
          period === "1d"
            ? e.exitPrice1d
            : period === "5d"
              ? e.exitPrice5d
              : period === "20d"
                ? e.exitPrice20d
                : e.exitPrice60d,
        return: e[retField] as number,
        excessReturn: e[excessField] as number,
      }))
      .sort((a, b) => new Date(a.earningsDate).getTime() - new Date(b.earningsDate).getTime()),
  };
}

export { median, stdDev, percentile, winRate };
