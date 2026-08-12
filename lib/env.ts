import { z } from "zod";

/**
 * Server-only environment variable validation. Fails fast with a clear
 * message instead of letting a missing/malformed env var surface as a
 * cryptic downstream error (e.g. an opaque Prisma connection failure).
 *
 * Import this only from server-side code (route handlers, server
 * components, scripts) — never from a "use client" component.
 */
const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
});

let cachedEnv: z.infer<typeof serverEnvSchema> | null = null;

export function getServerEnv() {
  if (cachedEnv) return cachedEnv;

  const result = serverEnvSchema.safeParse({
    DATABASE_URL: process.env.DATABASE_URL,
  });

  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }

  cachedEnv = result.data;
  return cachedEnv;
}
