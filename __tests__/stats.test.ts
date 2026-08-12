import { describe, it, expect } from "vitest";
import { mean, median, stdDev, percentile, winRate, isSmallSample } from "@/lib/analytics/stats";

describe("mean", () => {
  it("computes the average", () => {
    expect(mean([1, 2, 3, 4])).toBe(2.5);
  });
  it("returns null for empty input", () => {
    expect(mean([])).toBeNull();
  });
});

describe("median", () => {
  it("computes median for odd-length arrays", () => {
    expect(median([3, 1, 2])).toBe(2);
  });
  it("computes median for even-length arrays (average of middle two)", () => {
    expect(median([1, 2, 3, 4])).toBe(2.5);
  });
  it("returns null for empty input", () => {
    expect(median([])).toBeNull();
  });
});

describe("stdDev", () => {
  it("computes sample standard deviation", () => {
    // known: [2,4,4,4,5,5,7,9] -> sample stdev = 2.13809...
    expect(stdDev([2, 4, 4, 4, 5, 5, 7, 9])).toBeCloseTo(2.13809, 4);
  });
  it("returns null with fewer than 2 observations", () => {
    expect(stdDev([5])).toBeNull();
    expect(stdDev([])).toBeNull();
  });
});

describe("percentile", () => {
  it("computes the median as the 50th percentile", () => {
    expect(percentile([1, 2, 3, 4], 50)).toBeCloseTo(2.5, 10);
  });
  it("computes the min/max at 0/100", () => {
    expect(percentile([5, 1, 9], 0)).toBe(1);
    expect(percentile([5, 1, 9], 100)).toBe(9);
  });
  it("throws on an out-of-range percentile", () => {
    expect(() => percentile([1, 2, 3], 150)).toThrow();
  });
});

describe("winRate", () => {
  it("computes the fraction of positive values", () => {
    expect(winRate([0.1, -0.1, 0.2, -0.2, 0.05])).toBeCloseTo(0.6, 10);
  });
  it("treats exactly-zero as not a win", () => {
    expect(winRate([0, 0, 1])).toBeCloseTo(1 / 3, 10);
  });
  it("returns null for empty input", () => {
    expect(winRate([])).toBeNull();
  });
});

describe("isSmallSample", () => {
  it("flags samples below the threshold", () => {
    expect(isSmallSample(3)).toBe(true);
    expect(isSmallSample(50)).toBe(false);
  });
});
