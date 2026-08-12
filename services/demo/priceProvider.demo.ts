import type { PriceProvider, PricePoint } from "../providers.types";
import { generateDemoDataset } from "./demoDataset";

/**
 * Demo implementation reconstructs a per-ticker close series from the
 * generated events' daily-series windows. Because event windows overlap
 * across a company's history, this returns the union of all known points —
 * sufficient for chart rendering, though a real PriceProvider would return
 * a true unbroken daily series from a market-data vendor.
 */
export class DemoPriceProvider implements PriceProvider {
  async getPriceSeries(ticker: string, startDate: Date, endDate: Date): Promise<PricePoint[]> {
    const events = generateDemoDataset().events.filter((e) => e.ticker === ticker);
    const pointsByDate = new Map<string, number>();

    for (const event of events) {
      const eventDate = new Date(event.earningsDate);
      for (const point of event.dailySeries) {
        const date = new Date(eventDate);
        date.setUTCDate(date.getUTCDate() + point.day);
        const key = date.toISOString().slice(0, 10);
        if (date >= startDate && date <= endDate) {
          pointsByDate.set(key, point.stockClose);
        }
      }
    }

    return [...pointsByDate.entries()]
      .map(([date, close]) => ({ date: new Date(date), close }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}
