import { describe, it, expect } from "vitest";
import {
  calculateSharpeRatio,
  calculateMaxDrawdown,
  calculateAnnualizedReturn,
} from "@/lib/analytics/risk";

describe("calculateSharpeRatio", () => {
  it("returns null with fewer than 2 periods", () => {
    expect(calculateSharpeRatio([0.05])).toBeNull();
  });

  it("returns null when volatility is zero (avoid divide-by-zero)", () => {
    expect(calculateSharpeRatio([0.02, 0.02, 0.02])).toBeNull();
  });

  it("computes a positive Sharpe for consistently positive excess returns", () => {
    const result = calculateSharpeRatio([0.03, 0.05, 0.01, 0.04], 0, 12);
    expect(result).not.toBeNull();
    expect(result!).toBeGreaterThan(0);
  });

  it("subtracts the risk-free rate before computing excess return", () => {
    const withRf = calculateSharpeRatio([0.03, 0.05, 0.01, 0.04], 0.02, 12)!;
    const withoutRf = calculateSharpeRatio([0.03, 0.05, 0.01, 0.04], 0, 12)!;
    expect(withRf).toBeLessThan(withoutRf);
  });
});

describe("calculateMaxDrawdown", () => {
  it("computes zero drawdown for a monotonically rising curve", () => {
    expect(calculateMaxDrawdown([1, 1.1, 1.2, 1.3])).toBe(0);
  });

  it("computes the correct peak-to-trough decline", () => {
    // peak 1.2 -> trough 0.9 = -25%
    expect(calculateMaxDrawdown([1, 1.2, 0.9, 1.1])).toBeCloseTo(-0.25, 10);
  });

  it("handles multiple drawdowns and picks the worst", () => {
    // first dd: 1.0 -> 0.95 = -5%; second dd: 1.5 -> 0.75 = -50%
    expect(calculateMaxDrawdown([1, 0.95, 1.5, 0.75, 1.0])).toBeCloseTo(-0.5, 10);
  });

  it("returns null for an empty curve", () => {
    expect(calculateMaxDrawdown([])).toBeNull();
  });
});

describe("calculateAnnualizedReturn", () => {
  it("returns null for very short windows to avoid misleading extrapolation", () => {
    expect(calculateAnnualizedReturn(0.05, 3)).toBeNull();
  });

  it("annualizes a full-year return to itself", () => {
    expect(calculateAnnualizedReturn(0.12, 365)).toBeCloseTo(0.12, 4);
  });

  it("annualizes a half-year return upward", () => {
    const result = calculateAnnualizedReturn(0.12, 182.5)!;
    expect(result).toBeGreaterThan(0.12);
  });

  it("handles a total-loss scenario without producing NaN", () => {
    expect(calculateAnnualizedReturn(-1, 365)).toBe(-1);
  });
});
