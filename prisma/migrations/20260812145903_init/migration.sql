-- CreateEnum
CREATE TYPE "EarningsTiming" AS ENUM ('BEFORE_MARKET', 'AFTER_MARKET');

-- CreateEnum
CREATE TYPE "GuidanceStatus" AS ENUM ('RAISED', 'MAINTAINED', 'LOWERED', 'MIXED', 'NONE');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('DEMO', 'PRODUCTION');

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "ticker" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "sector" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EarningsEvent" (
    "id" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "earningsDate" TIMESTAMP(3) NOT NULL,
    "earningsReleaseTime" "EarningsTiming" NOT NULL,
    "fiscalQuarter" INTEGER NOT NULL,
    "fiscalYear" INTEGER NOT NULL,
    "marketCapAtEarnings" DOUBLE PRECISION NOT NULL,
    "actualEps" DOUBLE PRECISION,
    "estimatedEps" DOUBLE PRECISION,
    "epsSurprisePercent" DOUBLE PRECISION,
    "actualRevenue" DOUBLE PRECISION,
    "estimatedRevenue" DOUBLE PRECISION,
    "revenueSurprisePercent" DOUBLE PRECISION,
    "guidanceStatus" "GuidanceStatus" NOT NULL,
    "stockPriceBeforeEarnings" DOUBLE PRECISION NOT NULL,
    "entryPrice" DOUBLE PRECISION NOT NULL,
    "exitPrice1d" DOUBLE PRECISION NOT NULL,
    "exitPrice5d" DOUBLE PRECISION NOT NULL,
    "exitPrice20d" DOUBLE PRECISION NOT NULL,
    "exitPrice60d" DOUBLE PRECISION NOT NULL,
    "nextDayReturn" DOUBLE PRECISION NOT NULL,
    "fiveDayReturn" DOUBLE PRECISION NOT NULL,
    "twentyDayReturn" DOUBLE PRECISION NOT NULL,
    "sixtyDayReturn" DOUBLE PRECISION NOT NULL,
    "benchmarkTicker" TEXT NOT NULL DEFAULT 'SPY',
    "benchmark1dReturn" DOUBLE PRECISION NOT NULL,
    "benchmark5dReturn" DOUBLE PRECISION NOT NULL,
    "benchmark20dReturn" DOUBLE PRECISION NOT NULL,
    "benchmark60dReturn" DOUBLE PRECISION NOT NULL,
    "nextDayExcessReturn" DOUBLE PRECISION NOT NULL,
    "fiveDayExcessReturn" DOUBLE PRECISION NOT NULL,
    "twentyDayExcessReturn" DOUBLE PRECISION NOT NULL,
    "sixtyDayExcessReturn" DOUBLE PRECISION NOT NULL,
    "dataSource" "DataSource" NOT NULL DEFAULT 'DEMO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EarningsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Company_ticker_key" ON "Company"("ticker");

-- CreateIndex
CREATE INDEX "Company_sector_idx" ON "Company"("sector");

-- CreateIndex
CREATE INDEX "Company_industry_idx" ON "Company"("industry");

-- CreateIndex
CREATE INDEX "EarningsEvent_companyId_earningsDate_idx" ON "EarningsEvent"("companyId", "earningsDate");

-- CreateIndex
CREATE INDEX "EarningsEvent_earningsDate_idx" ON "EarningsEvent"("earningsDate");

-- CreateIndex
CREATE INDEX "EarningsEvent_guidanceStatus_idx" ON "EarningsEvent"("guidanceStatus");

-- CreateIndex
CREATE INDEX "EarningsEvent_epsSurprisePercent_idx" ON "EarningsEvent"("epsSurprisePercent");

-- CreateIndex
CREATE INDEX "EarningsEvent_revenueSurprisePercent_idx" ON "EarningsEvent"("revenueSurprisePercent");

-- CreateIndex
CREATE INDEX "EarningsEvent_marketCapAtEarnings_idx" ON "EarningsEvent"("marketCapAtEarnings");

-- CreateIndex
CREATE UNIQUE INDEX "EarningsEvent_companyId_fiscalYear_fiscalQuarter_key" ON "EarningsEvent"("companyId", "fiscalYear", "fiscalQuarter");

-- AddForeignKey
ALTER TABLE "EarningsEvent" ADD CONSTRAINT "EarningsEvent_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE CASCADE ON UPDATE CASCADE;
