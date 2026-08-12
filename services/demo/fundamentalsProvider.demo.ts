import type { FundamentalsProvider } from "../providers.types";
import { COMPANY_PROFILES } from "./companies";

export class DemoFundamentalsProvider implements FundamentalsProvider {
  async getSharesOutstanding(ticker: string): Promise<number> {
    const profile = COMPANY_PROFILES.find((p) => p.ticker === ticker);
    if (!profile) throw new Error(`Unknown ticker: ${ticker}`);
    return profile.sharesOutstandingMillions;
  }
}
