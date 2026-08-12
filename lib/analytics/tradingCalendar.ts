/**
 * Minimal trading-day calendar: Monday–Friday, no market-holiday calendar.
 * This is a documented simplification (see Methodology → Data Quality
 * Limitations) — a production system would swap this for a real NYSE
 * trading-day calendar. Because it's applied consistently to both the
 * stock and the SPY benchmark series, it does not bias relative/excess
 * returns, only the exact calendar mapping of trading-day offsets.
 */

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

export function nextTradingDay(date: Date): Date {
  const next = new Date(date.getTime() + ONE_DAY_MS);
  while (isWeekend(next)) next.setTime(next.getTime() + ONE_DAY_MS);
  return next;
}

export function previousTradingDay(date: Date): Date {
  const prev = new Date(date.getTime() - ONE_DAY_MS);
  while (isWeekend(prev)) prev.setTime(prev.getTime() - ONE_DAY_MS);
  return prev;
}

export function addTradingDays(date: Date, n: number): Date {
  let result = new Date(date);
  let remaining = n;
  while (remaining > 0) {
    result = nextTradingDay(result);
    remaining--;
  }
  return result;
}

/**
 * Resolves Day 0 — the first trading day on which the market has had the
 * opportunity to price in the earnings release — from the raw earnings
 * date and release-time flag.
 *
 * Rule (stated explicitly to prevent look-ahead bias):
 *  - AFTER_MARKET release: Day 0 = the next trading day after earningsDate
 *    (the release happens after that day's close, so the earliest
 *    reaction is the following session's open).
 *  - BEFORE_MARKET release: Day 0 = earningsDate itself, rolled forward to
 *    the nearest trading day if it falls on a weekend (the release happens
 *    before that day's open, so the reaction begins immediately).
 */
/** Builds a Mon–Fri trading-day calendar between two dates, inclusive. */
export function buildTradingDayCalendar(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  let cursor = new Date(start);
  if (isWeekend(cursor)) cursor = nextTradingDay(cursor);
  while (cursor.getTime() <= end.getTime()) {
    days.push(new Date(cursor));
    cursor = nextTradingDay(cursor);
  }
  return days;
}

export function resolveReactionDay(
  earningsDate: Date,
  releaseTime: "BEFORE_MARKET" | "AFTER_MARKET"
): Date {
  if (releaseTime === "AFTER_MARKET") {
    return nextTradingDay(earningsDate);
  }
  return isWeekend(earningsDate) ? nextTradingDay(earningsDate) : new Date(earningsDate);
}
