export interface HistogramBin {
  label: string;
  midpoint: number;
  count: number;
}

/** Builds equal-width bins spanning the data's min–max range. */
export function buildHistogram(values: number[], binCount = 16): HistogramBin[] {
  if (values.length === 0) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) {
    return [{ label: `${(min * 100).toFixed(1)}%`, midpoint: min, count: values.length }];
  }

  const width = (max - min) / binCount;
  const bins: HistogramBin[] = Array.from({ length: binCount }, (_, i) => {
    const start = min + i * width;
    return { label: `${(start * 100).toFixed(0)}%`, midpoint: start + width / 2, count: 0 };
  });

  for (const v of values) {
    const idx = Math.min(binCount - 1, Math.floor((v - min) / width));
    bins[idx].count++;
  }

  return bins;
}
