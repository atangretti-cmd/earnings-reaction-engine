import { describe, it, expect } from "vitest";
import { calculateEventStudy } from "@/lib/analytics/eventStudy";
import { makeEvent } from "./fixtures";

describe("calculateEventStudy", () => {
  it("computes day-0 cumulative return matching the 1-day return baked into the fixture", () => {
    const events = [makeEvent({ nextDayReturn: 0.05 })];
    const points = calculateEventStudy(events, [-1, 0]);
    const day0 = points.find((p) => p.day === 0)!;
    expect(day0.avgCumulativeReturn).toBeCloseTo(0.05, 10);
    expect(day0.n).toBe(1);
  });

  it("computes day -1 cumulative return as exactly zero (the baseline)", () => {
    const events = [makeEvent()];
    const points = calculateEventStudy(events, [-1, 0]);
    const dayMinus1 = points.find((p) => p.day === -1)!;
    expect(dayMinus1.avgCumulativeReturn).toBeCloseTo(0, 10);
  });

  it("computes excess cumulative return as stock minus benchmark", () => {
    const events = [makeEvent({ nextDayReturn: 0.05, benchmark1dReturn: 0.01, nextDayExcessReturn: 0.04 })];
    const points = calculateEventStudy(events, [0, 0]);
    const day0 = points[0];
    expect(day0.avgExcessCumulativeReturn).toBeCloseTo(0.04, 10);
  });

  it("averages across multiple events and reports correct sample size", () => {
    const events = [
      makeEvent({ nextDayReturn: 0.1 }),
      makeEvent({ nextDayReturn: -0.02 }),
    ];
    const points = calculateEventStudy(events, [0, 0]);
    expect(points[0].n).toBe(2);
    expect(points[0].avgCumulativeReturn).toBeCloseTo((0.1 - 0.02) / 2, 10);
  });

  it("returns null averages (not NaN) when no events have data for a day", () => {
    const points = calculateEventStudy([], [-1, 0]);
    expect(points[0].avgCumulativeReturn).toBeNull();
    expect(points[0].n).toBe(0);
  });
});
