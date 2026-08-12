import type { EarningsProvider, RawEarningsEvent } from "../providers.types";
import { generateDemoDataset } from "./demoDataset";

export class DemoEarningsProvider implements EarningsProvider {
  async getEarningsEvents(ticker: string): Promise<RawEarningsEvent[]> {
    return generateDemoDataset()
      .events.filter((e) => e.ticker === ticker)
      .map((e) => ({
        ticker: e.ticker,
        earningsDate: new Date(e.earningsDate),
        releaseTime: e.earningsReleaseTime,
        fiscalQuarter: e.fiscalQuarter,
        fiscalYear: e.fiscalYear,
        actualEps: e.actualEps,
        estimatedEps: e.estimatedEps,
        actualRevenue: e.actualRevenue,
        estimatedRevenue: e.estimatedRevenue,
        guidanceStatus: e.guidanceStatus,
      }));
  }
}
