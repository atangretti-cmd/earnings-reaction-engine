export interface EventFilters {
  ticker?: string;
  company?: string;
  sector?: string;
  industry?: string;
  marketCapMin?: number;
  marketCapMax?: number;
  dateFrom?: string;
  dateTo?: string;
  fiscalYear?: number;
  epsSurpriseMin?: number;
  epsSurpriseMax?: number;
  revenueSurpriseMin?: number;
  revenueSurpriseMax?: number;
  guidanceStatus?: string;
  reaction?: "positive" | "negative";
  epsResult?: "beat" | "miss";
  revenueResult?: "beat" | "miss";
}

/** Parses filters out of Next.js's URLSearchParams-like search params object. Ignores unknown/blank values. */
export function parseFilters(
  searchParams: Record<string, string | string[] | undefined>
): EventFilters {
  const get = (key: string): string | undefined => {
    const v = searchParams[key];
    const s = Array.isArray(v) ? v[0] : v;
    return s && s.length > 0 ? s : undefined;
  };
  const num = (key: string): number | undefined => {
    const s = get(key);
    if (s === undefined) return undefined;
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  };

  const reaction = get("reaction");
  const epsResult = get("epsResult");
  const revenueResult = get("revenueResult");

  return {
    ticker: get("ticker")?.toUpperCase(),
    company: get("company"),
    sector: get("sector"),
    industry: get("industry"),
    marketCapMin: num("marketCapMin"),
    marketCapMax: num("marketCapMax"),
    dateFrom: get("dateFrom"),
    dateTo: get("dateTo"),
    fiscalYear: num("fiscalYear"),
    epsSurpriseMin: num("epsSurpriseMin"),
    epsSurpriseMax: num("epsSurpriseMax"),
    revenueSurpriseMin: num("revenueSurpriseMin"),
    revenueSurpriseMax: num("revenueSurpriseMax"),
    guidanceStatus: get("guidanceStatus"),
    reaction: reaction === "positive" || reaction === "negative" ? reaction : undefined,
    epsResult: epsResult === "beat" || epsResult === "miss" ? epsResult : undefined,
    revenueResult: revenueResult === "beat" || revenueResult === "miss" ? revenueResult : undefined,
  };
}

/** Serializes filters back into a query string (used by filter-bar links/forms). */
export function filtersToSearchParams(filters: EventFilters): URLSearchParams {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  return params;
}
