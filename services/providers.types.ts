/**
 * Provider interfaces — the seam between "where earnings/price data comes
 * from" and the rest of the application. Every page and API route in this
 * app reads data out of the database (populated by prisma/seed.ts), not
 * directly from these providers, but the providers define the contract a
 * future real-data ingestion job would implement.
 *
 * To go from demo to real data:
 *   1. Implement each interface below against a real vendor (see the
 *      "Real Data Architecture" section of the README for candidate APIs).
 *   2. Point services/index.ts at the new implementations.
 *   3. Write an ingestion script (parallel to prisma/seed.ts) that calls
 *      these providers and upserts EarningsEvent rows using the same
 *      lib/analytics functions used today, so calculation logic never
 *      forks between demo and production.
 */

export interface CompanyMeta {
  ticker: string;
  companyName: string;
  sector: string;
  industry: string;
}

export interface CompanyProvider {
  getCompanies(): Promise<CompanyMeta[]>;
}

export type ReleaseTime = "BEFORE_MARKET" | "AFTER_MARKET";
export type GuidanceStatusValue = "RAISED" | "MAINTAINED" | "LOWERED" | "MIXED" | "NONE";

export interface RawEarningsEvent {
  ticker: string;
  earningsDate: Date;
  releaseTime: ReleaseTime;
  fiscalQuarter: number;
  fiscalYear: number;
  actualEps: number | null;
  estimatedEps: number | null;
  actualRevenue: number | null; // USD millions
  estimatedRevenue: number | null; // USD millions
  guidanceStatus: GuidanceStatusValue;
}

export interface EarningsProvider {
  getEarningsEvents(ticker: string): Promise<RawEarningsEvent[]>;
}

export interface PricePoint {
  date: Date;
  close: number;
}

export interface PriceProvider {
  getPriceSeries(ticker: string, startDate: Date, endDate: Date): Promise<PricePoint[]>;
}

export interface BenchmarkProvider {
  getBenchmarkSeries(startDate: Date, endDate: Date): Promise<PricePoint[]>;
  benchmarkTicker: string;
}

export interface FundamentalsProvider {
  getSharesOutstanding(ticker: string): Promise<number>;
}
