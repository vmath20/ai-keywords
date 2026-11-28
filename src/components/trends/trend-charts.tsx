"use client";

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import type { TrendSeriesPoint } from "@/lib/models";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const config = {
  demand: { label: "AI search volume", color: "var(--chart-1)" },
} satisfies ChartConfig;

function formatDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month) return value;
  return new Date(year, month - 1, day || 1).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export function TrendCharts({ series }: { series: TrendSeriesPoint[] }) {
  const data = series.map((point) => ({
    ...point,
    date: formatDate(point.date),
  }));

  if (!data.length) {
    return (
      <div className="surface-panel p-6 text-sm text-muted-foreground">
        Volume history appears after DataForSEO returns monthly AI search volume.
      </div>
    );
  }

  return (
    <div className="surface-panel p-6">
      <h2 className="text-base font-medium text-foreground">AI search volume</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Sum of monthly volume across the prompts in this run
      </p>
      <ChartContainer config={config} className="mt-4 h-80 w-full">
        <LineChart data={data} margin={{ left: 8, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} stroke="rgba(23,23,23,0.08)" />
          <XAxis dataKey="date" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line
            type="monotone"
            dataKey="demand"
            stroke="var(--color-demand)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
