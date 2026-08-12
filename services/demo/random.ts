/**
 * Deterministic PRNG (mulberry32) + Box-Muller normal sampling.
 *
 * The demo dataset must be reproducible — re-running `prisma db seed`
 * should generate the exact same "historical" data every time, the same
 * way a real ingestion job pulling from a fixed historical API would.
 */
export function createRng(seed: number) {
  let a = seed >>> 0;

  function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  function normal(mean = 0, sd = 1): number {
    // Box-Muller transform
    const u1 = Math.max(next(), 1e-9);
    const u2 = next();
    const z0 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    return mean + z0 * sd;
  }

  function range(min: number, max: number): number {
    return min + next() * (max - min);
  }

  function pick<T>(items: readonly T[], weights?: readonly number[]): T {
    if (!weights) return items[Math.floor(next() * items.length)];
    const total = weights.reduce((a, b) => a + b, 0);
    let r = next() * total;
    for (let i = 0; i < items.length; i++) {
      r -= weights[i];
      if (r <= 0) return items[i];
    }
    return items[items.length - 1];
  }

  function stringToSeed(str: string): number {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(31, h) + str.charCodeAt(i);
      h |= 0;
    }
    return h >>> 0;
  }

  return { next, normal, range, pick, stringToSeed };
}

export type Rng = ReturnType<typeof createRng>;
