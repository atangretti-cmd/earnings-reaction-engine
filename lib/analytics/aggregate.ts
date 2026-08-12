import type { EarningsEventRecord, HoldingPeriod } from "@/types/earnings";
import { returnField } from "@/types/earnings";
import { summarizeSample } from "./stats";

export interface GroupSummary {
  key: string;
  n: number;
  avgReturn1d: number | null;
  avgReturn5d: number | null;
  avgReturn20d: number | null;
  avgReturn60d: number | null;
  winRate1d: number | null;
}

/** Groups events by an arbitrary key function and summarizes returns for each group across all holding periods. */
export function groupAndSummarize(
  events: EarningsEventRecord[],
  keyFn: (e: EarningsEventRecord) => string
): GroupSummary[] {
  const groups = new Map<string, EarningsEventRecord[]>();
  for (const event of events) {
    const key = keyFn(event);
    const arr = groups.get(key) ?? [];
    arr.push(event);
    groups.set(key, arr);
  }

  return [...groups.entries()].map(([key, groupEvents]) => {
    const r1d = groupEvents.map((e) => e.nextDayReturn);
    return {
      key,
      n: groupEvents.length,
      avgReturn1d: summarizeSample(r1d).mean,
      avgReturn5d: summarizeSample(groupEvents.map((e) => e.fiveDayReturn)).mean,
      avgReturn20d: summarizeSample(groupEvents.map((e) => e.twentyDayReturn)).mean,
      avgReturn60d: summarizeSample(groupEvents.map((e) => e.sixtyDayReturn)).mean,
      winRate1d: summarizeSample(r1d).winRate,
    };
  });
}

export function summarizeByGuidance(events: EarningsEventRecord[]): GroupSummary[] {
  return groupAndSummarize(events, (e) => e.guidanceStatus).sort((a, b) =>
    a.key.localeCompare(b.key)
  );
}

export function summarizeBySector(events: EarningsEventRecord[]): GroupSummary[] {
  return groupAndSummarize(events, (e) => e.sector).sort(
    (a, b) => (b.avgReturn1d ?? -Infinity) - (a.avgReturn1d ?? -Infinity)
  );
}

export interface GuidanceCombination {
  label: string;
  n: number;
  avgReturn1d: number | null;
  avgReturn5d: number | null;
  avgReturn20d: number | null;
  avgReturn60d: number | null;
}

function summarizeCombo(events: EarningsEventRecord[], label: string): GuidanceCombination {
  return {
    label,
    n: events.length,
    avgReturn1d: summarizeSample(events.map((e) => e.nextDayReturn)).mean,
    avgReturn5d: summarizeSample(events.map((e) => e.fiveDayReturn)).mean,
    avgReturn20d: summarizeSample(events.map((e) => e.twentyDayReturn)).mean,
    avgReturn60d: summarizeSample(events.map((e) => e.sixtyDayReturn)).mean,
  };
}

/** Named EPS/revenue-beat × guidance combinations called out explicitly in the product spec (Guidance Analysis). */
export function summarizeGuidanceCombinations(events: EarningsEventRecord[]): GuidanceCombination[] {
  return [
    summarizeCombo(events.filter((e) => e.epsBeat === true && e.guidanceStatus === "RAISED"), "Beat EPS + Raised Guidance"),
    summarizeCombo(events.filter((e) => e.epsBeat === true && e.guidanceStatus === "LOWERED"), "Beat EPS + Lowered Guidance"),
    summarizeCombo(events.filter((e) => e.epsBeat === false && e.guidanceStatus === "RAISED"), "Missed EPS + Raised Guidance"),
    summarizeCombo(events.filter((e) => e.revenueBeat === true && e.guidanceStatus === "RAISED"), "Beat Revenue + Raised Guidance"),
    summarizeCombo(events.filter((e) => e.revenueBeat === true && e.guidanceStatus === "LOWERED"), "Beat Revenue + Lowered Guidance"),
  ];
}

/** Returns for a single holding period, bucketed by group — used for the "Average return by guidance category" chart. */
export function summarizeByGuidanceForPeriod(
  events: EarningsEventRecord[],
  period: HoldingPeriod
): Array<{ key: string; n: number; avgReturn: number | null }> {
  const field = returnField(period);
  return groupAndSummarize(events, (e) => e.guidanceStatus)
    .map((g) => {
      const groupEvents = events.filter((e) => e.guidanceStatus === g.key);
      return {
        key: g.key,
        n: g.n,
        avgReturn:
          groupEvents.length > 0
            ? groupEvents.reduce((sum, e) => sum + (e[field] as number), 0) / groupEvents.length
            : null,
      };
    })
    .sort((a, b) => a.key.localeCompare(b.key));
}
