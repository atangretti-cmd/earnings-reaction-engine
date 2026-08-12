/**
 * Static metadata + generation parameters for the 20 demo companies.
 * Prices, EPS/revenue baselines, betas, and volatilities below are
 * illustrative approximations for demo-data generation only — NOT real
 * historical financial figures. See DEMO DATA disclaimers throughout the UI.
 */
export interface CompanyProfile {
  ticker: string;
  companyName: string;
  sector: string;
  industry: string;
  startPrice: number;
  beta: number; // sensitivity to the synthetic SPY benchmark
  idioVolDaily: number; // idiosyncratic daily volatility (sd of daily log-ish return)
  extraDriftDaily: number; // small company-specific daily drift on top of beta*market
  epsBase: number; // approximate starting quarterly consensus EPS
  epsGrowthPerQuarter: number;
  revBaseMillions: number; // approximate starting quarterly consensus revenue, USD millions
  revGrowthPerQuarter: number;
  sharesOutstandingMillions: number;
}

export const COMPANY_PROFILES: CompanyProfile[] = [
  { ticker: "NVDA", companyName: "NVIDIA Corporation", sector: "Technology", industry: "Semiconductors", startPrice: 140, beta: 1.7, idioVolDaily: 0.026, extraDriftDaily: 0.0012, epsBase: 0.55, epsGrowthPerQuarter: 0.06, revBaseMillions: 22000, revGrowthPerQuarter: 0.07, sharesOutstandingMillions: 24500 },
  { ticker: "AAPL", companyName: "Apple Inc.", sector: "Technology", industry: "Consumer Electronics", startPrice: 180, beta: 1.15, idioVolDaily: 0.014, extraDriftDaily: 0.0003, epsBase: 1.5, epsGrowthPerQuarter: 0.02, revBaseMillions: 90000, revGrowthPerQuarter: 0.015, sharesOutstandingMillions: 15500 },
  { ticker: "MSFT", companyName: "Microsoft Corporation", sector: "Technology", industry: "Software - Infrastructure", startPrice: 340, beta: 1.1, idioVolDaily: 0.013, extraDriftDaily: 0.0005, epsBase: 2.7, epsGrowthPerQuarter: 0.025, revBaseMillions: 56000, revGrowthPerQuarter: 0.02, sharesOutstandingMillions: 7430 },
  { ticker: "AMZN", companyName: "Amazon.com, Inc.", sector: "Consumer Discretionary", industry: "Internet Retail", startPrice: 145, beta: 1.3, idioVolDaily: 0.019, extraDriftDaily: 0.0006, epsBase: 0.9, epsGrowthPerQuarter: 0.03, revBaseMillions: 140000, revGrowthPerQuarter: 0.02, sharesOutstandingMillions: 10300 },
  { ticker: "META", companyName: "Meta Platforms, Inc.", sector: "Technology", industry: "Internet Content & Social Media", startPrice: 330, beta: 1.4, idioVolDaily: 0.023, extraDriftDaily: 0.0007, epsBase: 4.4, epsGrowthPerQuarter: 0.03, revBaseMillions: 34000, revGrowthPerQuarter: 0.025, sharesOutstandingMillions: 2540 },
  { ticker: "GOOGL", companyName: "Alphabet Inc.", sector: "Technology", industry: "Internet Content & Search", startPrice: 135, beta: 1.15, idioVolDaily: 0.016, extraDriftDaily: 0.0004, epsBase: 1.5, epsGrowthPerQuarter: 0.025, revBaseMillions: 76000, revGrowthPerQuarter: 0.018, sharesOutstandingMillions: 12500 },
  { ticker: "AMD", companyName: "Advanced Micro Devices, Inc.", sector: "Technology", industry: "Semiconductors", startPrice: 105, beta: 1.8, idioVolDaily: 0.03, extraDriftDaily: 0.0008, epsBase: 0.5, epsGrowthPerQuarter: 0.05, revBaseMillions: 5800, revGrowthPerQuarter: 0.05, sharesOutstandingMillions: 1615 },
  { ticker: "TSLA", companyName: "Tesla, Inc.", sector: "Consumer Discretionary", industry: "Auto Manufacturers", startPrice: 250, beta: 2.0, idioVolDaily: 0.036, extraDriftDaily: 0.0002, epsBase: 0.7, epsGrowthPerQuarter: 0.015, revBaseMillions: 24000, revGrowthPerQuarter: 0.025, sharesOutstandingMillions: 3180 },
  { ticker: "NFLX", companyName: "Netflix, Inc.", sector: "Communication Services", industry: "Entertainment", startPrice: 450, beta: 1.3, idioVolDaily: 0.022, extraDriftDaily: 0.0006, epsBase: 3.7, epsGrowthPerQuarter: 0.035, revBaseMillions: 8500, revGrowthPerQuarter: 0.03, sharesOutstandingMillions: 440 },
  { ticker: "CRM", companyName: "Salesforce, Inc.", sector: "Technology", industry: "Software - Application", startPrice: 260, beta: 1.25, idioVolDaily: 0.021, extraDriftDaily: 0.0003, epsBase: 1.5, epsGrowthPerQuarter: 0.03, revBaseMillions: 8600, revGrowthPerQuarter: 0.02, sharesOutstandingMillions: 970 },
  { ticker: "ORCL", companyName: "Oracle Corporation", sector: "Technology", industry: "Software - Infrastructure", startPrice: 120, beta: 1.0, idioVolDaily: 0.016, extraDriftDaily: 0.0004, epsBase: 1.3, epsGrowthPerQuarter: 0.025, revBaseMillions: 12500, revGrowthPerQuarter: 0.02, sharesOutstandingMillions: 2750 },
  { ticker: "AVGO", companyName: "Broadcom Inc.", sector: "Technology", industry: "Semiconductors", startPrice: 900, beta: 1.3, idioVolDaily: 0.021, extraDriftDaily: 0.0006, epsBase: 10.0, epsGrowthPerQuarter: 0.03, revBaseMillions: 12000, revGrowthPerQuarter: 0.03, sharesOutstandingMillions: 460 },
  { ticker: "JPM", companyName: "JPMorgan Chase & Co.", sector: "Financials", industry: "Banks - Diversified", startPrice: 170, beta: 1.1, idioVolDaily: 0.014, extraDriftDaily: 0.0002, epsBase: 4.0, epsGrowthPerQuarter: 0.012, revBaseMillions: 40000, revGrowthPerQuarter: 0.01, sharesOutstandingMillions: 2900 },
  { ticker: "BAC", companyName: "Bank of America Corporation", sector: "Financials", industry: "Banks - Diversified", startPrice: 33, beta: 1.2, idioVolDaily: 0.017, extraDriftDaily: 0.0001, epsBase: 0.8, epsGrowthPerQuarter: 0.012, revBaseMillions: 25000, revGrowthPerQuarter: 0.008, sharesOutstandingMillions: 7900 },
  { ticker: "WMT", companyName: "Walmart Inc.", sector: "Consumer Staples", industry: "Discount Stores", startPrice: 60, beta: 0.6, idioVolDaily: 0.011, extraDriftDaily: 0.0004, epsBase: 0.6, epsGrowthPerQuarter: 0.015, revBaseMillions: 160000, revGrowthPerQuarter: 0.01, sharesOutstandingMillions: 8050 },
  { ticker: "COST", companyName: "Costco Wholesale Corporation", sector: "Consumer Staples", industry: "Discount Stores", startPrice: 550, beta: 0.8, idioVolDaily: 0.012, extraDriftDaily: 0.0005, epsBase: 3.5, epsGrowthPerQuarter: 0.02, revBaseMillions: 55000, revGrowthPerQuarter: 0.015, sharesOutstandingMillions: 443 },
  { ticker: "XOM", companyName: "Exxon Mobil Corporation", sector: "Energy", industry: "Oil & Gas Integrated", startPrice: 105, beta: 0.9, idioVolDaily: 0.016, extraDriftDaily: 0.0001, epsBase: 2.0, epsGrowthPerQuarter: 0.005, revBaseMillions: 85000, revGrowthPerQuarter: 0.005, sharesOutstandingMillions: 4200 },
  { ticker: "CVX", companyName: "Chevron Corporation", sector: "Energy", industry: "Oil & Gas Integrated", startPrice: 155, beta: 0.9, idioVolDaily: 0.015, extraDriftDaily: 0.0001, epsBase: 3.0, epsGrowthPerQuarter: 0.005, revBaseMillions: 50000, revGrowthPerQuarter: 0.005, sharesOutstandingMillions: 1830 },
  { ticker: "LLY", companyName: "Eli Lilly and Company", sector: "Healthcare", industry: "Drug Manufacturers - General", startPrice: 600, beta: 0.7, idioVolDaily: 0.018, extraDriftDaily: 0.0012, epsBase: 2.5, epsGrowthPerQuarter: 0.04, revBaseMillions: 9500, revGrowthPerQuarter: 0.04, sharesOutstandingMillions: 950 },
  { ticker: "UNH", companyName: "UnitedHealth Group Incorporated", sector: "Healthcare", industry: "Healthcare Plans", startPrice: 520, beta: 0.75, idioVolDaily: 0.017, extraDriftDaily: 0.0003, epsBase: 6.3, epsGrowthPerQuarter: 0.02, revBaseMillions: 92000, revGrowthPerQuarter: 0.015, sharesOutstandingMillions: 925 },
];
