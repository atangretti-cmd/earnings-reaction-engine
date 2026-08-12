/**
 * EPS and revenue surprise calculations.
 *
 * These are the two most misuse-prone formulas in earnings analytics:
 *   - Estimated EPS can be exactly zero or negative (loss-making or
 *     break-even consensus), which makes a naive percentage surprise
 *     divide-by-zero or sign-flip nonsensically.
 *   - Estimates or actuals can be missing entirely (no analyst coverage,
 *     data-vendor gap).
 *
 * Every function here returns `number | null` — never NaN or Infinity —
 * so the UI can render "N/A" instead of breaking.
 */

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * EPS Surprise % = (Actual − Estimated) / |Estimated| × 100
 *
 * Returns null when:
 *  - actual or estimated is missing
 *  - estimated is exactly 0 (percentage surprise is undefined — a $0.01 beat
 *    on a $0.00 estimate is an infinite percentage, which is not meaningful)
 */
export function calculateEpsSurprise(
  actualEps: number | null | undefined,
  estimatedEps: number | null | undefined
): number | null {
  if (!isFiniteNumber(actualEps) || !isFiniteNumber(estimatedEps)) return null;
  if (estimatedEps === 0) return null;

  const surprise = ((actualEps - estimatedEps) / Math.abs(estimatedEps)) * 100;
  return isFiniteNumber(surprise) ? surprise : null;
}

/**
 * Revenue Surprise % = (Actual − Estimated) / Estimated × 100
 *
 * Revenue estimates are conventionally positive, so unlike EPS we do not
 * take the absolute value in the denominator — but we still guard against
 * a zero or negative estimate (a data-quality problem, not a real scenario)
 * to avoid divide-by-zero or a sign-inverted "surprise."
 */
export function calculateRevenueSurprise(
  actualRevenue: number | null | undefined,
  estimatedRevenue: number | null | undefined
): number | null {
  if (!isFiniteNumber(actualRevenue) || !isFiniteNumber(estimatedRevenue)) return null;
  if (estimatedRevenue <= 0) return null;

  const surprise = ((actualRevenue - estimatedRevenue) / estimatedRevenue) * 100;
  return isFiniteNumber(surprise) ? surprise : null;
}

export function beatEps(actualEps: number | null, estimatedEps: number | null): boolean | null {
  if (!isFiniteNumber(actualEps) || !isFiniteNumber(estimatedEps)) return null;
  return actualEps > estimatedEps;
}

export function beatRevenue(
  actualRevenue: number | null,
  estimatedRevenue: number | null
): boolean | null {
  if (!isFiniteNumber(actualRevenue) || !isFiniteNumber(estimatedRevenue)) return null;
  return actualRevenue > estimatedRevenue;
}
