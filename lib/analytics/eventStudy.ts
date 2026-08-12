import type { EarningsEventRecord } from "@/types/earnings";
import { mean } from "./stats";

export interface EventStudyPoint {
  day: number;
  avgCumulativeReturn: number | null;
  avgBenchmarkCumulativeReturn: number | null;
  avgExcessCumulativeReturn: number | null;
  n: number;
}

/**
 * Day 0 = first valid trading reaction day (see Methodology). Cumulative
 * return at day k is computed relative to each event's own Day −1 close
 * (`stockPriceBeforeEarnings`), then averaged equal-weighted across events —
 * the standard event-study construction. Benchmark series uses the same
 * relative-day indexing so the two lines are directly comparable.
 */
export function calculateEventStudy(
  events: EarningsEventRecord[],
  dayRange: [number, number] = [-5, 20]
): EventStudyPoint[] {
  const [minDay, maxDay] = dayRange;
  const points: EventStudyPoint[] = [];

  for (let day = minDay; day <= maxDay; day++) {
    const stockCumReturns: number[] = [];
    const benchCumReturns: number[] = [];

    for (const event of events) {
      const series = event.dailySeries;
      const baseline = series.find((p) => p.day === -1);
      const target = series.find((p) => p.day === day);
      if (!baseline || !target || baseline.stockClose <= 0 || baseline.benchmarkClose <= 0) continue;

      stockCumReturns.push((target.stockClose - baseline.stockClose) / baseline.stockClose);
      benchCumReturns.push((target.benchmarkClose - baseline.benchmarkClose) / baseline.benchmarkClose);
    }

    const avgStock = mean(stockCumReturns);
    const avgBench = mean(benchCumReturns);

    points.push({
      day,
      avgCumulativeReturn: avgStock,
      avgBenchmarkCumulativeReturn: avgBench,
      avgExcessCumulativeReturn:
        avgStock !== null && avgBench !== null ? avgStock - avgBench : null,
      n: stockCumReturns.length,
    });
  }

  return points;
}

/** Convenience wrapper for comparing two event groups on the same day axis (used by the Event Study page). */
export function calculateEventStudyComparison(
  groupA: EarningsEventRecord[],
  groupB: EarningsEventRecord[],
  labelA: string,
  labelB: string,
  dayRange: [number, number] = [-5, 20]
) {
  return {
    labelA,
    labelB,
    nA: groupA.length,
    nB: groupB.length,
    seriesA: calculateEventStudy(groupA, dayRange),
    seriesB: calculateEventStudy(groupB, dayRange),
  };
}
