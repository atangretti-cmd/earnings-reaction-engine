import { PrismaClient } from "@prisma/client";
import { getServerEnv } from "@/lib/env";

/**
 * Singleton PrismaClient. In dev, Next.js hot-reloads modules on every
 * save, which would otherwise create a new PrismaClient (and a new DB
 * connection pool) per reload — this caches the instance on `globalThis`
 * to prevent connection exhaustion. Standard Prisma + Next.js pattern.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

getServerEnv(); // fail fast with a clear message if DATABASE_URL is missing/invalid

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
