/**
 * Return and excess-return calculations.
 *
 * Convention: all returns are decimal fractions (0.05 = +5%), computed as
 * simple (not log) returns, matching how the rest of the app displays and
 * compounds returns.
 */

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/** Simple return = (exit − entry) / entry. Guards against a non-positive entry price. */
export function calculateReturn(
  entryPrice: number | null | undefined,
  exitPrice: number | null | undefined
): number | null {
  if (!isFiniteNumber(entryPrice) || !isFiniteNumber(exitPrice)) return null;
  if (entryPrice <= 0) return null;

  const ret = (exitPrice - entryPrice) / entryPrice;
  return isFiniteNumber(ret) ? ret : null;
}

/** Excess return = asset return − benchmark return, over the same holding window. */
export function calculateExcessReturn(
  assetReturn: number | null | undefined,
  benchmarkReturn: number | null | undefined
): number | null {
  if (!isFiniteNumber(assetReturn) || !isFiniteNumber(benchmarkReturn)) return null;
  return assetReturn - benchmarkReturn;
}

/** Compounds a sequence of simple period returns into one total return. */
export function compoundReturns(periodReturns: number[]): number {
  return periodReturns.reduce((acc, r) => acc * (1 + r), 1) - 1;
}
