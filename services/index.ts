/**
 * Active provider set. This is the ONE file to edit when moving from demo
 * data to a real data vendor: swap the imports/instances below for
 * production implementations of the same interfaces (see
 * services/providers.types.ts), then update prisma/seed.ts or add a new
 * ingestion script that calls them.
 *
 * NOTE ON CURRENT WIRING: nothing in app/ or lib/ imports from this file
 * today. The live app reads exclusively from Postgres via lib/db/queries.ts,
 * and prisma/seed.ts calls services/demo/demoDataset.ts directly (bulk
 * generation doesn't benefit from the one-ticker-at-a-time provider
 * interface). This module is deliberately-unwired scaffolding: it exists so
 * a future real-data ingestion script has a stable, already-designed
 * contract to implement against, without requiring changes to the
 * analytics layer, the UI, or the database schema. It is not dead code left
 * over from a refactor — it was never wired in, on purpose.
 */
import { DemoCompanyProvider } from "./demo/companyProvider.demo";
import { DemoEarningsProvider } from "./demo/earningsProvider.demo";
import { DemoPriceProvider } from "./demo/priceProvider.demo";
import { DemoBenchmarkProvider } from "./demo/benchmarkProvider.demo";
import { DemoFundamentalsProvider } from "./demo/fundamentalsProvider.demo";

export const companyProvider = new DemoCompanyProvider();
export const earningsProvider = new DemoEarningsProvider();
export const priceProvider = new DemoPriceProvider();
export const benchmarkProvider = new DemoBenchmarkProvider();
export const fundamentalsProvider = new DemoFundamentalsProvider();

export { ACTIVE_DATA_SOURCE } from "@/lib/dataSource";

export type {
  CompanyMeta,
  RawEarningsEvent,
  PricePoint,
  ReleaseTime,
  GuidanceStatusValue,
} from "./providers.types";
