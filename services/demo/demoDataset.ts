/**
 * SYNTHETIC DEMO DATA GENERATOR — not real market data.
 *
 * Produces a deterministic, internally-consistent dataset of earnings
 * events for the 20 demo companies: a continuous daily price series per
 * company (correlated with a synthetic SPY benchmark via beta), with an
 * earnings-driven price "reaction" injected at each event's Day 0, sized
 * by a simple factor model on EPS surprise / revenue surprise / guidance
 * plus idiosyncratic noise. This gives the demo dataset a real, discoverable
 * (but noisy — not deterministic) relationship between surprises and
 * returns, which is what the Reaction Analyzer / Strategy Builder / Event
 * Study pages are built to explore.
 *
 * All EPS/revenue surprise and return/excess-return figures are computed
 * with the SAME shared functions in lib/analytics/* used everywhere else in
 * the app — this generator never reimplements that math.
 */
import { COMPANY_PROFILES, type CompanyProfile } from "./companies";
import { createRng, type Rng } from "./random";
import { buildTradingDayCalendar, resolveReactionDay } from "@/lib/analytics/tradingCalendar";
import { calculateEpsSurprise, calculateRevenueSurprise, beatEps, beatRevenue } from "@/lib/analytics/surprise";
import { calculateReturn, calculateExcessReturn } from "@/lib/analytics/returns";
import type {
  EarningsEventRecord,
  DailySeriesPoint,
  GuidanceStatus,
  EarningsTiming,
} from "@/types/earnings";

const TRADING_START = new Date("2021-09-01T00:00:00Z");
const TRADING_END = new Date("2026-03-02T00:00:00Z");
const QUARTERS_PER_COMPANY = 8;
const AVG_QUARTER_SPACING_DAYS = 63; // ~1 trading quarter
const SEED = 20260812; // fixed seed -> reproducible dataset

export interface DemoCompany {
  ticker: string;
  companyName: string;
  sector: string;
  industry: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Builds the shared synthetic SPY benchmark series over the full trading calendar. */
function buildBenchmarkSeries(tradingDays: Date[], rng: Rng): number[] {
  const closes: number[] = [420];
  for (let t = 1; t < tradingDays.length; t++) {
    const dailyReturn = rng.normal(0.00032, 0.009); // ~8%/yr drift, ~14%/yr vol
    closes.push(closes[t - 1] * (1 + dailyReturn));
  }
  return closes;
}

type GuidanceWeights = Record<GuidanceStatus, number>;

function pickGuidance(rng: Rng, combinedSurpriseScore: number): GuidanceStatus {
  let weights: GuidanceWeights;
  if (combinedSurpriseScore > 1.2) {
    weights = { RAISED: 60, MAINTAINED: 22, LOWERED: 2, MIXED: 8, NONE: 8 };
  } else if (combinedSurpriseScore > 0.3) {
    weights = { RAISED: 35, MAINTAINED: 40, LOWERED: 5, MIXED: 12, NONE: 8 };
  } else if (combinedSurpriseScore > -0.3) {
    weights = { RAISED: 15, MAINTAINED: 55, LOWERED: 10, MIXED: 12, NONE: 8 };
  } else if (combinedSurpriseScore > -1.2) {
    weights = { RAISED: 5, MAINTAINED: 30, LOWERED: 40, MIXED: 17, NONE: 8 };
  } else {
    weights = { RAISED: 2, MAINTAINED: 15, LOWERED: 62, MIXED: 13, NONE: 8 };
  }
  const keys = Object.keys(weights) as GuidanceStatus[];
  return rng.pick(keys, keys.map((k) => weights[k]));
}

const GUIDANCE_REACTION_EFFECT: Record<GuidanceStatus, number> = {
  RAISED: 0.02,
  MAINTAINED: 0,
  LOWERED: -0.025,
  MIXED: -0.005,
  NONE: 0,
};

interface GeneratedEvent {
  company: CompanyProfile;
  fiscalQuarter: number;
  fiscalYear: number;
  releaseTime: EarningsTiming;
  dayZeroIndex: number;
  estimatedEps: number | null;
  actualEps: number | null;
  estimatedRevenue: number | null;
  actualRevenue: number | null;
  guidanceStatus: GuidanceStatus;
}

/**
 * A handful of FINAL events (picked across the whole 160-event dataset, not
 * per-company) are deliberately overridden to exercise edge cases —
 * zero/negative EPS estimate, missing actual/estimate, missing revenue —
 * so the UI is proven not to break on them in the live demo, not just in
 * unit tests. Surprise percentages are recomputed with the same shared
 * calculateEpsSurprise/calculateRevenueSurprise functions used everywhere
 * else, so they correctly resolve to null. Price/return fields are left as
 * originally generated (regenerating a causally-consistent price reaction
 * for these few rows is unnecessary for a demo edge-case fixture).
 */
function applyEdgeCaseOverrides(events: EarningsEventRecord[]): void {
  const targets = [12, 45, 78, 101, 130].filter((i) => i < events.length);
  const [zeroEst, negativeEst, missingActual, missingEstimate, missingRevenue] = targets;

  if (zeroEst !== undefined) {
    const e = events[zeroEst];
    e.estimatedEps = 0;
    e.actualEps = 0.04;
    e.epsSurprisePercent = calculateEpsSurprise(e.actualEps, e.estimatedEps);
    e.epsBeat = beatEps(e.actualEps, e.estimatedEps);
  }
  if (negativeEst !== undefined) {
    const e = events[negativeEst];
    e.estimatedEps = -0.4;
    e.actualEps = -0.15; // narrower loss than expected = a "beat"
    e.epsSurprisePercent = calculateEpsSurprise(e.actualEps, e.estimatedEps);
    e.epsBeat = beatEps(e.actualEps, e.estimatedEps);
  }
  if (missingActual !== undefined) {
    const e = events[missingActual];
    e.actualEps = null;
    e.epsSurprisePercent = calculateEpsSurprise(e.actualEps, e.estimatedEps);
    e.epsBeat = beatEps(e.actualEps, e.estimatedEps);
  }
  if (missingEstimate !== undefined) {
    const e = events[missingEstimate];
    e.estimatedEps = null;
    e.epsSurprisePercent = calculateEpsSurprise(e.actualEps, e.estimatedEps);
    e.epsBeat = beatEps(e.actualEps, e.estimatedEps);
  }
  if (missingRevenue !== undefined) {
    const e = events[missingRevenue];
    e.actualRevenue = null;
    e.estimatedRevenue = null;
    e.revenueSurprisePercent = calculateRevenueSurprise(e.actualRevenue, e.estimatedRevenue);
    e.revenueBeat = beatRevenue(e.actualRevenue, e.estimatedRevenue);
  }
}

let cachedDataset: { companies: DemoCompany[]; events: EarningsEventRecord[] } | null = null;

export function generateDemoDataset(): {
  companies: DemoCompany[];
  events: EarningsEventRecord[];
} {
  if (cachedDataset) return cachedDataset;

  const rng = createRng(SEED);
  const tradingDays = buildTradingDayCalendar(TRADING_START, TRADING_END);
  const spyCloses = buildBenchmarkSeries(tradingDays, rng);

  const companies: DemoCompany[] = COMPANY_PROFILES.map((p) => ({
    ticker: p.ticker,
    companyName: p.companyName,
    sector: p.sector,
    industry: p.industry,
  }));

  const allEvents: EarningsEventRecord[] = [];

  for (const profile of COMPANY_PROFILES) {
    const companyRng = createRng(SEED ^ rng.stringToSeed(profile.ticker));

    // 1) Pick this company's 8 earnings-date indices (staggered start, jittered spacing)
    const startOffset = 15 + Math.floor(companyRng.next() * 35);
    const eventIndices: number[] = [];
    let cursor = startOffset;
    for (let q = 0; q < QUARTERS_PER_COMPANY; q++) {
      eventIndices.push(cursor);
      cursor += AVG_QUARTER_SPACING_DAYS + Math.round(companyRng.range(-4, 4));
    }
    // Guarantee room for day+59 exit and day-5 baseline
    while (
      eventIndices[eventIndices.length - 1] + 59 >= tradingDays.length &&
      eventIndices.length > 0
    ) {
      eventIndices.pop();
    }

    // 2) Generate this quarter's fundamentals + guidance for every event first
    //    (needed before building the price series, since the reaction jump
    //    is driven by the surprise).
    const generated: GeneratedEvent[] = eventIndices.map((idx, q) => {
      const releaseTime: EarningsTiming = companyRng.next() < 0.65 ? "AFTER_MARKET" : "BEFORE_MARKET";

      const epsConsensus = profile.epsBase * Math.pow(1 + profile.epsGrowthPerQuarter, q);
      const epsSurpriseFrac = clamp(companyRng.normal(0.03, 0.045), -0.4, 0.6);
      const estimatedEps = Number(epsConsensus.toFixed(2));
      const actualEps = Number((epsConsensus * (1 + epsSurpriseFrac)).toFixed(2));

      const revConsensus = profile.revBaseMillions * Math.pow(1 + profile.revGrowthPerQuarter, q);
      const revSurpriseFrac = clamp(companyRng.normal(0.015, 0.025), -0.3, 0.35);
      const estimatedRevenue = Number(revConsensus.toFixed(1));
      const actualRevenue = Number((revConsensus * (1 + revSurpriseFrac)).toFixed(1));

      const epsSurprisePct = calculateEpsSurprise(actualEps, estimatedEps) ?? 0;
      const revSurprisePct = calculateRevenueSurprise(actualRevenue, estimatedRevenue) ?? 0;
      const combinedScore = epsSurprisePct / 10 + revSurprisePct / 8;
      const guidanceStatus = pickGuidance(companyRng, combinedScore);

      // fiscal quarter/year: 8 consecutive quarters ending near "today"
      const fiscalQuarter = ((q % 4) + 1) as number;
      const fiscalYear = 2023 + Math.floor(q / 4);

      const dayZeroDate = resolveReactionDay(tradingDays[idx], releaseTime);
      const rawDayZeroIndex = tradingDays.findIndex(
        (d) => d.getTime() >= dayZeroDate.getTime()
      );
      // If the resolved reaction day falls outside the generated calendar, use an
      // explicit out-of-range sentinel (never the raw announcement index) so the
      // later bounds check skips this event — falling back to the announcement
      // date itself would reintroduce look-ahead bias for AFTER_MARKET releases
      // (the reaction day must never resolve to the pre-release trading day).
      const dayZeroIndex = rawDayZeroIndex === -1 ? tradingDays.length : rawDayZeroIndex;

      return {
        company: profile,
        fiscalQuarter,
        fiscalYear,
        releaseTime,
        dayZeroIndex,
        estimatedEps,
        actualEps,
        estimatedRevenue,
        actualRevenue,
        guidanceStatus,
      };
    });

    // 3) Build this company's continuous daily price series, injecting the
    //    earnings-day reaction (+ a short drift-continuation) at each event.
    const reactionByIndex = new Map<number, number>();
    for (const ev of generated) {
      const epsSurprise = calculateEpsSurprise(ev.actualEps, ev.estimatedEps);
      const revSurprise = calculateRevenueSurprise(ev.actualRevenue, ev.estimatedRevenue);
      const baseModel =
        0.1 * ((epsSurprise ?? 0) / 10) +
        0.07 * ((revSurprise ?? 0) / 10) +
        GUIDANCE_REACTION_EFFECT[ev.guidanceStatus];
      const noise = companyRng.normal(0, 0.035);
      const reactionReturn = clamp(baseModel + noise, -0.35, 0.35);
      reactionByIndex.set(ev.dayZeroIndex, reactionReturn);
    }

    const closes: number[] = [profile.startPrice];
    for (let t = 1; t < tradingDays.length; t++) {
      let dailyReturn: number;
      if (reactionByIndex.has(t)) {
        dailyReturn = reactionByIndex.get(t)!;
      } else {
        const marketReturn = spyCloses[t] / spyCloses[t - 1] - 1;
        let driftBoost = 0;
        // small post-earnings drift continuation for ~3 sessions after an event
        for (let lag = 1; lag <= 3; lag++) {
          if (reactionByIndex.has(t - lag)) {
            driftBoost += reactionByIndex.get(t - lag)! * 0.04;
          }
        }
        dailyReturn =
          profile.beta * marketReturn +
          companyRng.normal(profile.extraDriftDaily, profile.idioVolDaily) +
          driftBoost;
      }
      closes.push(Math.max(0.5, closes[t - 1] * (1 + dailyReturn)));
    }

    // 4) Materialize each event's full record (prices, returns, excess returns, daily series)
    for (const ev of generated) {
      const d0 = ev.dayZeroIndex;
      if (d0 - 5 < 0 || d0 + 59 >= tradingDays.length) continue;

      const dayMinus1Close = closes[d0 - 1];
      const gapFraction = clamp(companyRng.range(0.3, 0.7), 0, 1);
      const reactionReturn = reactionByIndex.get(d0) ?? 0;
      const entryPrice = Number((dayMinus1Close * (1 + reactionReturn * gapFraction)).toFixed(2));

      const exitPrice1d = Number(closes[d0].toFixed(2));
      const exitPrice5d = Number(closes[d0 + 4].toFixed(2));
      const exitPrice20d = Number(closes[d0 + 19].toFixed(2));
      const exitPrice60d = Number(closes[d0 + 59].toFixed(2));
      const stockPriceBeforeEarnings = Number(dayMinus1Close.toFixed(2));

      const spyBase = spyCloses[d0 - 1];
      const benchmark1dReturn = spyCloses[d0] / spyBase - 1;
      const benchmark5dReturn = spyCloses[d0 + 4] / spyBase - 1;
      const benchmark20dReturn = spyCloses[d0 + 19] / spyBase - 1;
      const benchmark60dReturn = spyCloses[d0 + 59] / spyBase - 1;

      const nextDayReturn = calculateReturn(entryPrice, exitPrice1d)!;
      const fiveDayReturn = calculateReturn(entryPrice, exitPrice5d)!;
      const twentyDayReturn = calculateReturn(entryPrice, exitPrice20d)!;
      const sixtyDayReturn = calculateReturn(entryPrice, exitPrice60d)!;

      const marketCapAtEarnings = Number(
        (stockPriceBeforeEarnings * profile.sharesOutstandingMillions).toFixed(1)
      );

      const dailySeries: DailySeriesPoint[] = [];
      for (let day = -5; day <= 60; day++) {
        const idx = d0 + day;
        dailySeries.push({
          day,
          stockClose: Number(closes[idx].toFixed(2)),
          benchmarkClose: Number(spyCloses[idx].toFixed(2)),
        });
      }

      allEvents.push({
        id: `${profile.ticker}-${ev.fiscalYear}Q${ev.fiscalQuarter}`,
        ticker: profile.ticker,
        companyName: profile.companyName,
        sector: profile.sector,
        industry: profile.industry,
        earningsDate: tradingDays[Math.min(d0, tradingDays.length - 1)].toISOString().slice(0, 10),
        earningsReleaseTime: ev.releaseTime,
        fiscalQuarter: ev.fiscalQuarter,
        fiscalYear: ev.fiscalYear,
        marketCapAtEarnings,
        actualEps: ev.actualEps,
        estimatedEps: ev.estimatedEps,
        epsSurprisePercent: calculateEpsSurprise(ev.actualEps, ev.estimatedEps),
        actualRevenue: ev.actualRevenue,
        estimatedRevenue: ev.estimatedRevenue,
        revenueSurprisePercent: calculateRevenueSurprise(ev.actualRevenue, ev.estimatedRevenue),
        guidanceStatus: ev.guidanceStatus,
        epsBeat: beatEps(ev.actualEps, ev.estimatedEps),
        revenueBeat: beatRevenue(ev.actualRevenue, ev.estimatedRevenue),
        reactionPositive: nextDayReturn > 0,
        stockPriceBeforeEarnings,
        entryPrice,
        exitPrice1d,
        exitPrice5d,
        exitPrice20d,
        exitPrice60d,
        nextDayReturn,
        fiveDayReturn,
        twentyDayReturn,
        sixtyDayReturn,
        benchmarkTicker: "SPY",
        benchmark1dReturn,
        benchmark5dReturn,
        benchmark20dReturn,
        benchmark60dReturn,
        nextDayExcessReturn: calculateExcessReturn(nextDayReturn, benchmark1dReturn)!,
        fiveDayExcessReturn: calculateExcessReturn(fiveDayReturn, benchmark5dReturn)!,
        twentyDayExcessReturn: calculateExcessReturn(twentyDayReturn, benchmark20dReturn)!,
        sixtyDayExcessReturn: calculateExcessReturn(sixtyDayReturn, benchmark60dReturn)!,
        dataSource: "DEMO",
        dailySeries,
      });
    }
  }

  applyEdgeCaseOverrides(allEvents);

  cachedDataset = { companies, events: allEvents };
  return cachedDataset;
}
