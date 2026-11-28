"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendSeriesPoint } from "@/lib/models";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const config = {
  demand: { label: "Prompt demand", color: "var(--chart-1)" },
  visibility: { label: "Brand visibility %", color: "var(--chart-2)" },
  citations: { label: "Citations", color: "var(--chart-5)" },
} satisfies ChartConfig;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function TrendCharts({ series }: { series: TrendSeriesPoint[] }) {
  const data = series.map((point) => ({
    ...point,
    date: formatDate(point.date),
  }));

  return (
    <div className="grid gap-6">
      <div className="surface-panel p-5">
        <h2 className="font-heading text-2xl text-ink">Prompt demand over time</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Aggregate demand across tracked AI-search prompts.
        </p>
        <ChartContainer config={config} className="mt-4 h-[320px] w-full">
          <AreaChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
            <defs>
              <linearGradient id="demandFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-demand)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--color-demand)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="demand"
              stroke="var(--color-demand)"
              fill="url(#demandFill)"
              strokeWidth={2.5}
            />
          </AreaChart>
        </ChartContainer>
      </div>

      <div className="surface-panel p-5">
        <h2 className="font-heading text-2xl text-ink">Visibility and citations</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Historical brand visibility alongside citation volume.
        </p>
        <ChartContainer config={config} className="mt-4 h-[300px] w-full">
          <LineChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis yAxisId="left" tickLine={false} axisLine={false} unit="%" />
            <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="visibility"
              stroke="var(--color-visibility)"
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="citations"
              stroke="var(--color-citations)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </div>
    </div>
  );
}
