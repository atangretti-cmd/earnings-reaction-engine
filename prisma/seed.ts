/**
 * Seeds the database with the demo dataset (20 companies, 160+ earnings
 * events). Safe to re-run: companies are upserted by ticker, events are
 * upserted by (company, fiscal year, fiscal quarter), so running this
 * against an already-seeded database updates records in place instead of
 * duplicating them.
 *
 * Usage:
 *   npm run db:seed
 */
import { PrismaClient, Prisma } from "@prisma/client";
import { generateDemoDataset } from "../services/demo/demoDataset";
import { validateEarningsEventBatch } from "../lib/validation/earningsEvent";

const prisma = new PrismaClient();

async function main() {
  console.log("[seed] Generating demo dataset...");
  const { companies, events } = generateDemoDataset();
  console.log(`[seed] Generated ${companies.length} companies and ${events.length} earnings events.`);

  console.log("[seed] Validating records...");
  const { valid, errors } = validateEarningsEventBatch(events);

  if (errors.length > 0) {
    console.error(`[seed] ${errors.length} record(s) failed validation and will be skipped:`);
    for (const err of errors.slice(0, 20)) {
      console.error(`  - [${err.ticker} #${err.index}] ${err.issues.join("; ")}`);
    }
  }
  console.log(`[seed] ${valid.length} of ${events.length} records passed validation.`);

  console.log("[seed] Upserting companies...");
  const companyIdByTicker = new Map<string, string>();
  for (const company of companies) {
    const record = await prisma.company.upsert({
      where: { ticker: company.ticker },
      update: {
        companyName: company.companyName,
        sector: company.sector,
        industry: company.industry,
      },
      create: {
        ticker: company.ticker,
        companyName: company.companyName,
        sector: company.sector,
        industry: company.industry,
      },
    });
    companyIdByTicker.set(company.ticker, record.id);
  }
  console.log(`[seed] Upserted ${companyIdByTicker.size} companies.`);

  console.log("[seed] Upserting earnings events...");
  let created = 0;
  let skipped = 0;

  for (const event of valid) {
    const companyId = companyIdByTicker.get(event.ticker);
    if (!companyId) {
      console.error(`[seed] No company found for ticker ${event.ticker} — skipping event.`);
      skipped++;
      continue;
    }

    await prisma.earningsEvent.upsert({
      where: {
        uniqueCompanyFiscalPeriod: {
          companyId,
          fiscalYear: event.fiscalYear,
          fiscalQuarter: event.fiscalQuarter,
        },
      },
      update: {
        earningsDate: new Date(event.earningsDate),
        earningsReleaseTime: event.earningsReleaseTime,
        marketCapAtEarnings: event.marketCapAtEarnings,
        actualEps: event.actualEps,
        estimatedEps: event.estimatedEps,
        epsSurprisePercent: event.epsSurprisePercent,
        actualRevenue: event.actualRevenue,
        estimatedRevenue: event.estimatedRevenue,
        revenueSurprisePercent: event.revenueSurprisePercent,
        guidanceStatus: event.guidanceStatus,
        epsBeat: event.epsBeat,
        revenueBeat: event.revenueBeat,
        reactionPositive: event.reactionPositive,
        stockPriceBeforeEarnings: event.stockPriceBeforeEarnings,
        entryPrice: event.entryPrice,
        exitPrice1d: event.exitPrice1d,
        exitPrice5d: event.exitPrice5d,
        exitPrice20d: event.exitPrice20d,
        exitPrice60d: event.exitPrice60d,
        nextDayReturn: event.nextDayReturn,
        fiveDayReturn: event.fiveDayReturn,
        twentyDayReturn: event.twentyDayReturn,
        sixtyDayReturn: event.sixtyDayReturn,
        benchmarkTicker: event.benchmarkTicker,
        benchmark1dReturn: event.benchmark1dReturn,
        benchmark5dReturn: event.benchmark5dReturn,
        benchmark20dReturn: event.benchmark20dReturn,
        benchmark60dReturn: event.benchmark60dReturn,
        nextDayExcessReturn: event.nextDayExcessReturn,
        fiveDayExcessReturn: event.fiveDayExcessReturn,
        twentyDayExcessReturn: event.twentyDayExcessReturn,
        sixtyDayExcessReturn: event.sixtyDayExcessReturn,
        dataSource: event.dataSource,
        dailySeries: event.dailySeries as unknown as Prisma.InputJsonValue,
      },
      create: {
        companyId,
        earningsDate: new Date(event.earningsDate),
        earningsReleaseTime: event.earningsReleaseTime,
        fiscalQuarter: event.fiscalQuarter,
        fiscalYear: event.fiscalYear,
        marketCapAtEarnings: event.marketCapAtEarnings,
        actualEps: event.actualEps,
        estimatedEps: event.estimatedEps,
        epsSurprisePercent: event.epsSurprisePercent,
        actualRevenue: event.actualRevenue,
        estimatedRevenue: event.estimatedRevenue,
        revenueSurprisePercent: event.revenueSurprisePercent,
        guidanceStatus: event.guidanceStatus,
        epsBeat: event.epsBeat,
        revenueBeat: event.revenueBeat,
        reactionPositive: event.reactionPositive,
        stockPriceBeforeEarnings: event.stockPriceBeforeEarnings,
        entryPrice: event.entryPrice,
        exitPrice1d: event.exitPrice1d,
        exitPrice5d: event.exitPrice5d,
        exitPrice20d: event.exitPrice20d,
        exitPrice60d: event.exitPrice60d,
        nextDayReturn: event.nextDayReturn,
        fiveDayReturn: event.fiveDayReturn,
        twentyDayReturn: event.twentyDayReturn,
        sixtyDayReturn: event.sixtyDayReturn,
        benchmarkTicker: event.benchmarkTicker,
        benchmark1dReturn: event.benchmark1dReturn,
        benchmark5dReturn: event.benchmark5dReturn,
        benchmark20dReturn: event.benchmark20dReturn,
        benchmark60dReturn: event.benchmark60dReturn,
        nextDayExcessReturn: event.nextDayExcessReturn,
        fiveDayExcessReturn: event.fiveDayExcessReturn,
        twentyDayExcessReturn: event.twentyDayExcessReturn,
        sixtyDayExcessReturn: event.sixtyDayExcessReturn,
        dataSource: event.dataSource,
        dailySeries: event.dailySeries as unknown as Prisma.InputJsonValue,
      },
    });
    created++;
  }

  console.log(`[seed] Done. ${created} earnings events upserted, ${skipped} skipped.`);
}

main()
  .catch((err) => {
    console.error("[seed] Fatal error:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
