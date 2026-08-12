import { describe, it, expect } from "vitest";
import { calculateEpsSurprise, calculateRevenueSurprise, beatEps, beatRevenue } from "@/lib/analytics/surprise";

describe("calculateEpsSurprise", () => {
  it("computes a standard positive surprise", () => {
    expect(calculateEpsSurprise(1.1, 1.0)).toBeCloseTo(10, 6);
  });

  it("computes a standard negative surprise (miss)", () => {
    expect(calculateEpsSurprise(0.9, 1.0)).toBeCloseTo(-10, 6);
  });

  it("uses abs(estimated) in the denominator for negative estimates", () => {
    // Estimated a loss of -$0.50, actual loss narrower at -$0.25: a "beat"
    expect(calculateEpsSurprise(-0.25, -0.5)).toBeCloseTo(50, 6);
  });

  it("returns null when estimated EPS is exactly zero (undefined percentage)", () => {
    expect(calculateEpsSurprise(0.05, 0)).toBeNull();
    expect(calculateEpsSurprise(0, 0)).toBeNull();
  });

  it("returns null when actual EPS is missing", () => {
    expect(calculateEpsSurprise(null, 1.0)).toBeNull();
    expect(calculateEpsSurprise(undefined, 1.0)).toBeNull();
  });

  it("returns null when estimated EPS is missing", () => {
    expect(calculateEpsSurprise(1.0, null)).toBeNull();
  });

  it("never returns NaN or Infinity", () => {
    const result = calculateEpsSurprise(1.0, 0);
    expect(result === null || Number.isFinite(result)).toBe(true);
  });
});

describe("calculateRevenueSurprise", () => {
  it("computes a standard positive surprise", () => {
    expect(calculateRevenueSurprise(1050, 1000)).toBeCloseTo(5, 6);
  });

  it("computes a standard miss", () => {
    expect(calculateRevenueSurprise(950, 1000)).toBeCloseTo(-5, 6);
  });

  it("returns null when estimated revenue is zero", () => {
    expect(calculateRevenueSurprise(100, 0)).toBeNull();
  });

  it("returns null when estimated revenue is negative (data-quality guard)", () => {
    expect(calculateRevenueSurprise(100, -50)).toBeNull();
  });

  it("returns null when either value is missing", () => {
    expect(calculateRevenueSurprise(null, 1000)).toBeNull();
    expect(calculateRevenueSurprise(1000, null)).toBeNull();
    expect(calculateRevenueSurprise(undefined, undefined)).toBeNull();
  });
});

describe("beatEps / beatRevenue", () => {
  it("flags beats and misses correctly", () => {
    expect(beatEps(1.1, 1.0)).toBe(true);
    expect(beatEps(0.9, 1.0)).toBe(false);
    expect(beatRevenue(1050, 1000)).toBe(true);
    expect(beatRevenue(950, 1000)).toBe(false);
  });

  it("returns null on missing data instead of throwing", () => {
    expect(beatEps(null, 1.0)).toBeNull();
    expect(beatRevenue(1000, null)).toBeNull();
  });
});
