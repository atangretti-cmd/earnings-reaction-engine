-- AlterTable
ALTER TABLE "EarningsEvent" ADD COLUMN     "epsBeat" BOOLEAN,
ADD COLUMN     "reactionPositive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "revenueBeat" BOOLEAN;

-- CreateIndex
CREATE INDEX "EarningsEvent_epsBeat_idx" ON "EarningsEvent"("epsBeat");

-- CreateIndex
CREATE INDEX "EarningsEvent_revenueBeat_idx" ON "EarningsEvent"("revenueBeat");

-- CreateIndex
CREATE INDEX "EarningsEvent_reactionPositive_idx" ON "EarningsEvent"("reactionPositive");
