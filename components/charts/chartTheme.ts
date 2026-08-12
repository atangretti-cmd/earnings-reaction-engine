export const CHART_COLORS = {
  grid: "#2c2c2a",
  axis: "#898781",
  tooltipBg: "#1e1e22",
  tooltipBorder: "rgba(255,255,255,0.1)",
  good: "#0ca30c",
  critical: "#d03b3b",
  series: ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#008300", "#9085e9", "#e66767"],
};

export const MARKET_CAP_CATEGORIES = [
  { label: "Mega Cap (>$200B)", min: 200_000, max: Infinity },
  { label: "Large Cap ($10B–$200B)", min: 10_000, max: 200_000 },
  { label: "Mid Cap ($2B–$10B)", min: 2_000, max: 10_000 },
  { label: "Small Cap (<$2B)", min: 0, max: 2_000 },
];

export function marketCapCategory(marketCapMillions: number): string {
  const found = MARKET_CAP_CATEGORIES.find((c) => marketCapMillions >= c.min && marketCapMillions < c.max);
  return found?.label ?? "Unknown";
}

export function colorForIndex(index: number): string {
  return CHART_COLORS.series[index % CHART_COLORS.series.length];
}
