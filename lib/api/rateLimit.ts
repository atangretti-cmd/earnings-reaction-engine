import "server-only";

/**
 * Rate-limiting seam for public API routes. This is a no-op pass-through by
 * default — the demo dataset is small and public routes are read-only, so
 * there's no cost pressure to justify standing up Redis for a portfolio
 * project. The interface exists so a real limiter can be dropped in without
 * touching route handlers.
 *
 * To enable in production: add `@upstash/ratelimit` + `@upstash/redis`,
 * create a free Upstash Redis database, set UPSTASH_REDIS_REST_URL /
 * UPSTASH_REDIS_REST_TOKEN, and replace the body of `checkRateLimit` with
 * a real sliding-window check keyed by IP (from the `x-forwarded-for`
 * header on Vercel).
 */
export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds?: number;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- identifier is unused by this no-op stub; kept in the signature so a real limiter drop-in doesn't need to change call sites
export async function checkRateLimit(identifier: string): Promise<RateLimitResult> {
  return { allowed: true };
}

export function getClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  return forwardedFor?.split(",")[0]?.trim() ?? "unknown";
}
