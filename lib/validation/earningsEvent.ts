import { z } from "zod";

/**
 * Validates and normalizes one earnings-event record before it is written
 * to the database. Used by prisma/seed.ts today, and intended to be reused
 * unchanged by any future real-data ingestion script — validation logic
 * must not fork between demo and production data paths.
 */
export const earningsEventInputSchema = z.object({
  ticker: z
    .string()
    .trim()
    .min(1, "ticker is required")
    .max(10)
    .transform((t) => t.toUpperCase()),
  companyName: z.string().trim().min(1),
  sector: z.string().trim().min(1),
  industry: z.string().trim().min(1),

  earningsDate: z.string().refine((d) => !Number.isNaN(Date.parse(d)), "invalid earningsDate"),
  earningsReleaseTime: z.enum(["BEFORE_MARKET", "AFTER_MARKET"]),
  fiscalQuarter: z.number().int().min(1).max(4),
  fiscalYear: z.number().int().min(1990).max(2100),
  marketCapAtEarnings: z.number().positive(),

  actualEps: z.number().finite().nullable(),
  estimatedEps: z.number().finite().nullable(),
  epsSurprisePercent: z.number().finite().nullable(),

  actualRevenue: z.number().finite().nullable(),
  estimatedRevenue: z.number().finite().nullable(),
  revenueSurprisePercent: z.number().finite().nullable(),

  guidanceStatus: z.enum(["RAISED", "MAINTAINED", "LOWERED", "MIXED", "NONE"]),
  epsBeat: z.boolean().nullable(),
  revenueBeat: z.boolean().nullable(),
  reactionPositive: z.boolean(),

  stockPriceBeforeEarnings: z.number().positive(),
  entryPrice: z.number().positive(),
  exitPrice1d: z.number().positive(),
  exitPrice5d: z.number().positive(),
  exitPrice20d: z.number().positive(),
  exitPrice60d: z.number().positive(),

  nextDayReturn: z.number().finite(),
  fiveDayReturn: z.number().finite(),
  twentyDayReturn: z.number().finite(),
  sixtyDayReturn: z.number().finite(),

  benchmarkTicker: z.string().trim().min(1),
  benchmark1dReturn: z.number().finite(),
  benchmark5dReturn: z.number().finite(),
  benchmark20dReturn: z.number().finite(),
  benchmark60dReturn: z.number().finite(),

  nextDayExcessReturn: z.number().finite(),
  fiveDayExcessReturn: z.number().finite(),
  twentyDayExcessReturn: z.number().finite(),
  sixtyDayExcessReturn: z.number().finite(),

  dataSource: z.enum(["DEMO", "PRODUCTION"]),
  dailySeries: z
    .array(
      z.object({
        day: z.number().int(),
        stockClose: z.number().positive(),
        benchmarkClose: z.number().positive(),
      })
    )
    .min(1),
});

export type ValidatedEarningsEventInput = z.infer<typeof earningsEventInputSchema>;

export interface IngestionResult {
  valid: ValidatedEarningsEventInput[];
  errors: Array<{ ticker: string; index: number; issues: string[] }>;
}

/** Validates a batch of raw records, collecting per-record errors instead of throwing on the first bad row. */
export function validateEarningsEventBatch(records: unknown[]): IngestionResult {
  const valid: ValidatedEarningsEventInput[] = [];
  const errors: IngestionResult["errors"] = [];

  records.forEach((record, index) => {
    const result = earningsEventInputSchema.safeParse(record);
    if (result.success) {
      valid.push(result.data);
    } else {
      const ticker =
        typeof record === "object" && record !== null && "ticker" in record
          ? String((record as Record<string, unknown>).ticker)
          : "UNKNOWN";
      errors.push({
        ticker,
        index,
        issues: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
  });

  return { valid, errors };
}
