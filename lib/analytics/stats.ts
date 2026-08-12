/**
 * General-purpose descriptive statistics used across the Reaction Analyzer,
 * Strategy Builder, and Event Study. All functions accept arrays that may
 * contain non-finite/missing values are expected to be pre-filtered by the
 * caller — these operate on clean `number[]`.
 */

export function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/** Sample standard deviation (n − 1 denominator). Requires at least 2 observations. */
export function stdDev(values: number[]): number | null {
  if (values.length < 2) return null;
  const m = mean(values)!;
  const variance = values.reduce((sum, v) => sum + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

/** Linear-interpolation percentile (matches numpy's default "linear" method). */
export function percentile(values: number[], p: number): number | null {
  if (values.length === 0) return null;
  if (p < 0 || p > 100) throw new Error("percentile must be between 0 and 100");
  const sorted = [...values].sort((a, b) => a - b);
  if (sorted.length === 1) return sorted[0];

  const rank = (p / 100) * (sorted.length - 1);
  const lowerIndex = Math.floor(rank);
  const upperIndex = Math.ceil(rank);
  if (lowerIndex === upperIndex) return sorted[lowerIndex];

  const weight = rank - lowerIndex;
  return sorted[lowerIndex] * (1 - weight) + sorted[upperIndex] * weight;
}

/** Fraction of values strictly greater than zero. */
export function winRate(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.filter((v) => v > 0).length / values.length;
}

export interface SampleSummary {
  n: number;
  mean: number | null;
  median: number | null;
  stdDev: number | null;
  min: number | null;
  max: number | null;
  p25: number | null;
  p75: number | null;
  winRate: number | null;
}

export function summarizeSample(values: number[]): SampleSummary {
  return {
    n: values.length,
    mean: mean(values),
    median: median(values),
    stdDev: stdDev(values),
    min: values.length ? Math.min(...values) : null,
    max: values.length ? Math.max(...values) : null,
    p25: percentile(values, 25),
    p75: percentile(values, 75),
    winRate: winRate(values),
  };
}

/**
 * Minimum sample size below which we prominently warn users rather than
 * present statistics as meaningful. This is a UX threshold, not a formal
 * significance test — small samples are still shown (this is a research
 * tool), but never silently.
 */
export const SMALL_SAMPLE_THRESHOLD = 10;

export function isSmallSample(n: number): boolean {
  return n < SMALL_SAMPLE_THRESHOLD;
}
