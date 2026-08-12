import { mean, stdDev } from "./stats";

/**
 * Sharpe ratio over a series of PERIODIC returns (e.g. one return per
 * non-overlapping portfolio rebalance period — see
 * lib/analytics/strategy.ts for how those periods are constructed).
 *
 * Deliberately NOT computed on raw overlapping per-event returns: doing so
 * treats correlated, overlapping-in-time trades as independent samples,
 * which understates volatility and inflates the ratio. See Methodology
 * page ("Portfolio-Level Performance") for the full explanation.
 *
 * @param periodicReturns one return per rebalance period, chronological
 * @param riskFreeRatePerPeriod risk-free rate over the same period length (default 0)
 * @param periodsPerYear used to annualize (e.g. 252 / holdingDays)
 */
export function calculateSharpeRatio(
  periodicReturns: number[],
  riskFreeRatePerPeriod = 0,
  periodsPerYear = 12
): number | null {
  if (periodicReturns.length < 2) return null;

  const excessReturns = periodicReturns.map((r) => r - riskFreeRatePerPeriod);
  const avgExcess = mean(excessReturns);
  const sd = stdDev(excessReturns);
  if (avgExcess === null || sd === null || sd === 0) return null;

  return (avgExcess / sd) * Math.sqrt(periodsPerYear);
}

/**
 * Maximum drawdown of an equity curve, expressed as a negative decimal
 * fraction (e.g. -0.23 = a 23% peak-to-trough decline).
 *
 * @param equityCurve cumulative portfolio value starting at 1.0, chronological
 */
export function calculateMaxDrawdown(equityCurve: number[]): number | null {
  if (equityCurve.length === 0) return null;

  let peak = equityCurve[0];
  let maxDrawdown = 0;

  for (const value of equityCurve) {
    if (value > peak) peak = value;
    const drawdown = peak > 0 ? (value - peak) / peak : 0;
    if (drawdown < maxDrawdown) maxDrawdown = drawdown;
  }

  return maxDrawdown;
}

/**
 * Annualized return from a total return over a known elapsed period.
 * Returns null for very short windows where annualizing would be
 * misleading (a 3-day +2% "annualizes" to an absurd number).
 */
export function calculateAnnualizedReturn(
  totalReturn: number,
  elapsedCalendarDays: number
): number | null {
  const MIN_DAYS_FOR_ANNUALIZATION = 60;
  if (elapsedCalendarDays < MIN_DAYS_FOR_ANNUALIZATION) return null;
  if (totalReturn <= -1) return -1;

  const years = elapsedCalendarDays / 365;
  const annualized = Math.pow(1 + totalReturn, 1 / years) - 1;
  return Number.isFinite(annualized) ? annualized : null;
}
