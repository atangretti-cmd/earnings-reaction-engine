/*
  Warnings:

  - Added the required column `dailySeries` to the `EarningsEvent` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EarningsEvent" ADD COLUMN     "dailySeries" JSONB NOT NULL;
