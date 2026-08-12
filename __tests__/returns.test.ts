import { describe, it, expect } from "vitest";
import { calculateReturn, calculateExcessReturn, compoundReturns } from "@/lib/analytics/returns";

describe("calculateReturn", () => {
  it("computes a standard positive return", () => {
    expect(calculateReturn(100, 110)).toBeCloseTo(0.1, 10);
  });

  it("computes a standard negative return", () => {
    expect(calculateReturn(100, 90)).toBeCloseTo(-0.1, 10);
  });

  it("returns null for zero or negative entry price", () => {
    expect(calculateReturn(0, 100)).toBeNull();
    expect(calculateReturn(-5, 100)).toBeNull();
  });

  it("returns null on missing prices", () => {
    expect(calculateReturn(null, 100)).toBeNull();
    expect(calculateReturn(100, undefined)).toBeNull();
  });
});

describe("calculateExcessReturn", () => {
  it("subtracts benchmark return from asset return", () => {
    expect(calculateExcessReturn(0.1, 0.03)).toBeCloseTo(0.07, 10);
    expect(calculateExcessReturn(-0.02, 0.03)).toBeCloseTo(-0.05, 10);
  });

  it("returns null on missing inputs", () => {
    expect(calculateExcessReturn(null, 0.03)).toBeNull();
  });
});

describe("compoundReturns", () => {
  it("compounds a sequence of period returns", () => {
    // +10% then +10% = +21%, not +20%
    expect(compoundReturns([0.1, 0.1])).toBeCloseTo(0.21, 10);
  });

  it("returns 0 for an empty sequence", () => {
    expect(compoundReturns([])).toBe(0);
  });

  it("handles a total wipeout correctly", () => {
    expect(compoundReturns([-1, 0.5])).toBeCloseTo(-1, 10);
  });
});
