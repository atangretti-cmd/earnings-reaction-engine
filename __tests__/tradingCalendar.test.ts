import { describe, it, expect } from "vitest";
import { resolveReactionDay, nextTradingDay, addTradingDays, isWeekend } from "@/lib/analytics/tradingCalendar";

describe("resolveReactionDay", () => {
  it("AFTER_MARKET: reaction day is the next trading day (prevents using same-day close as if it were post-earnings)", () => {
    // Tuesday 2026-03-10
    const earningsDate = new Date("2026-03-10T00:00:00Z");
    const reaction = resolveReactionDay(earningsDate, "AFTER_MARKET");
    expect(reaction.toISOString().slice(0, 10)).toBe("2026-03-11");
  });

  it("AFTER_MARKET on a Friday rolls to the following Monday", () => {
    // Friday 2026-03-13
    const earningsDate = new Date("2026-03-13T00:00:00Z");
    const reaction = resolveReactionDay(earningsDate, "AFTER_MARKET");
    expect(reaction.toISOString().slice(0, 10)).toBe("2026-03-16"); // Monday
  });

  it("BEFORE_MARKET: reaction day is the earnings date itself on a weekday", () => {
    const earningsDate = new Date("2026-03-10T00:00:00Z");
    const reaction = resolveReactionDay(earningsDate, "BEFORE_MARKET");
    expect(reaction.toISOString().slice(0, 10)).toBe("2026-03-10");
  });

  it("BEFORE_MARKET on a weekend rolls forward to the next trading day", () => {
    // Saturday 2026-03-14
    const earningsDate = new Date("2026-03-14T00:00:00Z");
    const reaction = resolveReactionDay(earningsDate, "BEFORE_MARKET");
    expect(isWeekend(reaction)).toBe(false);
    expect(reaction.toISOString().slice(0, 10)).toBe("2026-03-16"); // Monday
  });
});

describe("addTradingDays", () => {
  it("skips weekends when adding trading days", () => {
    // Thursday 2026-03-12 + 3 trading days -> Fri, (skip Sat/Sun), Mon, Tue = 2026-03-17
    const start = new Date("2026-03-12T00:00:00Z");
    const result = addTradingDays(start, 3);
    expect(result.toISOString().slice(0, 10)).toBe("2026-03-17");
  });
});

describe("nextTradingDay", () => {
  it("never returns a weekend date", () => {
    for (let i = 0; i < 14; i++) {
      const d = new Date(Date.UTC(2026, 2, 1 + i));
      expect(isWeekend(nextTradingDay(d))).toBe(false);
    }
  });
});
