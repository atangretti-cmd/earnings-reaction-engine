import type { BenchmarkProvider, PricePoint } from "../providers.types";
import { generateDemoDataset } from "./demoDataset";

export class DemoBenchmarkProvider implements BenchmarkProvider {
  benchmarkTicker = "SPY";

  async getBenchmarkSeries(startDate: Date, endDate: Date): Promise<PricePoint[]> {
    const events = generateDemoDataset().events;
    const pointsByDate = new Map<string, number>();

    for (const event of events) {
      const eventDate = new Date(event.earningsDate);
      for (const point of event.dailySeries) {
        const date = new Date(eventDate);
        date.setUTCDate(date.getUTCDate() + point.day);
        const key = date.toISOString().slice(0, 10);
        if (date >= startDate && date <= endDate) {
          pointsByDate.set(key, point.benchmarkClose);
        }
      }
    }

    return [...pointsByDate.entries()]
      .map(([date, close]) => ({ date: new Date(date), close }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}
