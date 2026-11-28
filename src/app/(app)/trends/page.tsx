import { Suspense } from "react";
import { connection } from "next/server";
import { TrendCharts } from "@/components/trends/trend-charts";
import { getDashboardSummary, getTrendSeries } from "@/lib/data";

export default function TrendsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading volume</p>}>
      <TrendsContent />
    </Suspense>
  );
}

async function TrendsContent() {
  await connection();
  const [series, summary] = await Promise.all([
    getTrendSeries(),
    getDashboardSummary(),
  ]);
  const first = series[0];
  const latest = series[series.length - 1];
  const demandGrowth =
    first && latest
      ? Math.round(((latest.demand - first.demand) / Math.max(first.demand, 1)) * 100)
      : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-foreground">Volume</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Monthly AI search volume from {summary.sources.enrichment}.
          {first && latest
            ? ` Combined volume is ${demandGrowth >= 0 ? "up" : "down"} ${Math.abs(demandGrowth)}% since ${first.date.slice(0, 7)}.`
            : " Run research to fill this chart."}
        </p>
      </div>
      <TrendCharts series={series} />
    </div>
  );
}
