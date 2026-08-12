import { describe, it, expect } from "vitest";
import { calculateStrategyPerformance } from "@/lib/analytics/strategy";
import { calculateAnnualizedReturn } from "@/lib/analytics/risk";
import { makeEvent } from "./fixtures";

describe("calculateStrategyPerformance — event level", () => {
  it("summarizes n, average, and win rate correctly", () => {
    const events = [
      makeEvent({ nextDayReturn: 0.1, ticker: "A", earningsDate: "2026-01-05" }),
      makeEvent({ nextDayReturn: -0.05, ticker: "B", earningsDate: "2026-01-06" }),
      makeEvent({ nextDayReturn: 0.02, ticker: "C", earningsDate: "2026-01-07" }),
    ];
    const result = calculateStrategyPerformance(events, "1d");
    expect(result.eventLevel.n).toBe(3);
    expect(result.eventLevel.avgReturn).toBeCloseTo((0.1 - 0.05 + 0.02) / 3, 10);
    expect(result.eventLevel.winRate).toBeCloseTo(2 / 3, 10);
  });

  it("identifies best and worst events", () => {
    const events = [
      makeEvent({ nextDayReturn: 0.1, ticker: "BEST", earningsDate: "2026-01-05" }),
      makeEvent({ nextDayReturn: -0.2, ticker: "WORST", earningsDate: "2026-01-06" }),
    ];
    const result = calculateStrategyPerformance(events, "1d");
    expect(result.eventLevel.bestEvent?.ticker).toBe("BEST");
    expect(result.eventLevel.worstEvent?.ticker).toBe("WORST");
  });

  it("returns n=0 and null stats for an empty event list", () => {
    const result = calculateStrategyPerformance([], "20d");
    expect(result.eventLevel.n).toBe(0);
    expect(result.eventLevel.avgReturn).toBeNull();
    expect(result.portfolioLevel.totalReturn).toBeNull();
  });
});

describe("calculateStrategyPerformance — portfolio level (non-overlapping buckets)", () => {
  it("does not simply sum overlapping-period returns (avoids double counting)", () => {
    // Two trades entering on the same day with a 20-day holding period should
    // land in the SAME bucket and be averaged, not both fully compounded as
    // if they used independent capital.
    const events = [
      makeEvent({ ticker: "A", earningsDate: "2026-01-05", twentyDayReturn: 0.1 }),
      makeEvent({ ticker: "B", earningsDate: "2026-01-05", twentyDayReturn: 0.2 }),
    ];
    const result = calculateStrategyPerformance(events, "20d");
    expect(result.portfolioLevel.numRebalancePeriods).toBe(1);
    expect(result.portfolioLevel.buckets[0].periodReturn).toBeCloseTo(0.15, 10);
    expect(result.portfolioLevel.totalReturn).toBeCloseTo(0.15, 10);
  });

  it("compounds sequential non-overlapping buckets rather than adding returns", () => {
    const events = [
      makeEvent({ ticker: "A", earningsDate: "2026-01-01", twentyDayReturn: 0.1 }),
      makeEvent({ ticker: "B", earningsDate: "2026-03-01", twentyDayReturn: 0.1 }), // ~59 days later, separate bucket
    ];
    const result = calculateStrategyPerformance(events, "20d");
    expect(result.portfolioLevel.numRebalancePeriods).toBe(2);
    // Compounded: 1.1 * 1.1 - 1 = 0.21, not 0.2
    expect(result.portfolioLevel.totalReturn).toBeCloseTo(0.21, 6);
  });

  it("produces a max drawdown of 0 when every bucket is positive", () => {
    const events = [
      makeEvent({ ticker: "A", earningsDate: "2026-01-01", twentyDayReturn: 0.1 }),
      makeEvent({ ticker: "B", earningsDate: "2026-03-01", twentyDayReturn: 0.05 }),
    ];
    const result = calculateStrategyPerformance(events, "20d");
    expect(result.portfolioLevel.maxDrawdown).toBe(0);
  });

  it("includes the final holding period in elapsed time for annualization, not just the last entry date", () => {
    // Capital in the last bucket stays deployed for a full holding period past
    // its entry date — annualizing over (lastEntry - firstEntry) alone
    // understates elapsed time and overstates the annualized return.
    const events = [
      makeEvent({ ticker: "A", earningsDate: "2020-01-01", sixtyDayReturn: 0.05 }),
      makeEvent({ ticker: "B", earningsDate: "2021-06-01", sixtyDayReturn: 0.05 }), // ~517 days later
    ];
    const result = calculateStrategyPerformance(events, "60d");
    const totalReturn = result.portfolioLevel.totalReturn!;
    const actualAnnualized = result.portfolioLevel.annualizedReturn!;

    const naiveEntryToEntryDays = Math.round(
      (new Date("2021-06-01").getTime() - new Date("2020-01-01").getTime()) / 86_400_000
    );
    const naiveAnnualized = calculateAnnualizedReturn(totalReturn, naiveEntryToEntryDays)!;

    expect(actualAnnualized).toBeLessThan(naiveAnnualized);
  });
});
