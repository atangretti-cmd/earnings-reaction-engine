import type { Metadata } from "next";
import { getFilteredEvents, getDistinctSectors, getDistinctIndustries } from "@/lib/db/queries";
import { parseFilters } from "@/types/filters";
import { calculateEventStudyComparison } from "@/lib/analytics/eventStudy";
import type { EarningsEventRecord } from "@/types/earnings";
import { FilterBar } from "@/components/filters/FilterBar";
import { CompareDimensionSelector } from "@/components/filters/CompareDimensionSelector";
import { COMPARE_DIMENSIONS, type CompareDimension } from "@/lib/eventStudyDimensions";
import { Card, CardHeader } from "@/components/ui/Card";
import { CumulativeReturnChart } from "@/components/charts/CumulativeReturnChart";

export const metadata: Metadata = {
  title: "Event Study",
  description: "Compare average cumulative and benchmark-adjusted returns from Day -5 to Day +20 across two historical groups.",
};

function isCompareDimension(v: string | undefined): v is CompareDimension {
  return v !== undefined && v in COMPARE_DIMENSIONS;
}

function splitByDimension(
  events: EarningsEventRecord[],
  dimension: CompareDimension
): [EarningsEventRecord[], EarningsEventRecord[]] {
  switch (dimension) {
    case "guidance":
      return [
        events.filter((e) => e.guidanceStatus === "RAISED"),
        events.filter((e) => e.guidanceStatus === "LOWERED"),
      ];
    case "epsResult":
      return [events.filter((e) => e.epsBeat === true), events.filter((e) => e.epsBeat === false)];
    case "revenueResult":
      return [events.filter((e) => e.revenueBeat === true), events.filter((e) => e.revenueBeat === false)];
    case "reaction":
      return [
        events.filter((e) => e.reactionPositive === true),
        events.filter((e) => e.reactionPositive === false),
      ];
  }
}

export default async function EventStudyPage({ searchParams }: PageProps<"/event-study">) {
  const resolvedParams = await searchParams;
  const rawParams = resolvedParams as Record<string, string | string[] | undefined>;
  const filters = parseFilters(rawParams);
  const compareByParam = Array.isArray(rawParams.compareBy) ? rawParams.compareBy[0] : rawParams.compareBy;
  const dimension: CompareDimension = isCompareDimension(compareByParam) ? compareByParam : "guidance";

  const [events, sectors, industries] = await Promise.all([
    getFilteredEvents(filters, { take: 2000 }),
    getDistinctSectors(),
    getDistinctIndustries(),
  ]);

  const [groupA, groupB] = splitByDimension(events, dimension);
  const config = COMPARE_DIMENSIONS[dimension];
  const comparison = calculateEventStudyComparison(groupA, groupB, config.groupALabel, config.groupBLabel, [-5, 20]);

  const rawSeries = [
    { label: config.groupALabel, color: "#3987e5", points: comparison.seriesA.map((p) => ({ day: p.day, value: p.avgCumulativeReturn })) },
    { label: config.groupBLabel, color: "#e66767", points: comparison.seriesB.map((p) => ({ day: p.day, value: p.avgCumulativeReturn })) },
  ];
  const excessSeries = [
    { label: config.groupALabel, color: "#3987e5", points: comparison.seriesA.map((p) => ({ day: p.day, value: p.avgExcessCumulativeReturn })) },
    { label: config.groupBLabel, color: "#e66767", points: comparison.seriesB.map((p) => ({ day: p.day, value: p.avgExcessCumulativeReturn })) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-ink-primary">Event Study</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Day 0 is the first valid trading reaction day. Cumulative return is measured relative to each
          event&apos;s Day −1 close and averaged equal-weighted across events in each group.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <FilterBar sectors={sectors} industries={industries} preserveParams={["compareBy"]} />
      </div>
      <CompareDimensionSelector current={dimension} />

      <div className="grid grid-cols-2 gap-3 sm:w-fit sm:grid-cols-2">
        <div className="rounded-md border border-hairline bg-surface px-4 py-2 text-sm">
          <span className="text-ink-muted">{config.groupALabel}: </span>
          <span className="font-semibold text-ink-primary">n = {comparison.nA}</span>
        </div>
        <div className="rounded-md border border-hairline bg-surface px-4 py-2 text-sm">
          <span className="text-ink-muted">{config.groupBLabel}: </span>
          <span className="font-semibold text-ink-primary">n = {comparison.nB}</span>
        </div>
      </div>

      <Card>
        <CardHeader title="Average Cumulative Return" subtitle="Day -5 to Day +20, relative to Day -1 close" />
        <div className="p-3">
          <CumulativeReturnChart series={rawSeries} height={360} />
        </div>
      </Card>

      <Card>
        <CardHeader title="Average Benchmark-Adjusted Cumulative Return" subtitle="Cumulative return minus SPY's cumulative return over the same window" />
        <div className="p-3">
          <CumulativeReturnChart series={excessSeries} height={360} />
        </div>
      </Card>
    </div>
  );
}
