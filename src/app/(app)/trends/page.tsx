import { connection } from "next/server";
import { TrendCharts } from "@/components/trends/trend-charts";
import { getDashboardSummary, getTrendSeries } from "@/lib/data";

export default async function TrendsPage() {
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
    <div className="space-y-8 animate-rise">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-harbor">Historical trends</p>
        <h1 className="mt-2 font-heading text-4xl text-ink text-balance">
          Demand, visibility, and citation momentum
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Built from the visibility tracking layer ({summary.sources.visibility}).
          {first && latest
            ? ` Sample demand is up ${demandGrowth}% since ${first.date}.`
            : " Run onboarding or refresh visibility to populate trends."}
        </p>
      </div>
      <TrendCharts series={series} />
    </div>
  );
}
