"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import type { RankingPoint, SentimentBreakdown, SovPoint } from "@/lib/models";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const sentimentConfig = {
  positive: { label: "Positive", color: "var(--chart-5)" },
  neutral: { label: "Neutral", color: "var(--chart-2)" },
  negative: { label: "Negative", color: "var(--chart-3)" },
} satisfies ChartConfig;

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function competitorKey(name: string) {
  return `c_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`;
}

export function TrackingCharts({
  brandName,
  sov,
  rankings,
  sentiment,
}: {
  brandName: string;
  sov: SovPoint[];
  rankings: RankingPoint[];
  sentiment: SentimentBreakdown[];
}) {
  const competitorNames = Object.keys(sov[0]?.competitors ?? {});

  const chartConfig = {
    brand: { label: brandName, color: COLORS[0] },
    ...Object.fromEntries(
      competitorNames.map((name, index) => [
        competitorKey(name),
        { label: name, color: COLORS[(index + 1) % COLORS.length] },
      ]),
    ),
  } satisfies ChartConfig;

  const sovData = sov.map((point) => {
    const row: Record<string, string | number> = {
      date: formatDate(point.date),
      brand: point.brand,
    };
    for (const name of competitorNames) {
      row[competitorKey(name)] = point.competitors[name] ?? 0;
    }
    return row;
  });

  const rankingData = rankings.map((point) => {
    const row: Record<string, string | number> = {
      date: formatDate(point.date),
      brand: point.brand,
    };
    for (const name of competitorNames) {
      row[competitorKey(name)] = point.competitors[name] ?? 0;
    }
    return row;
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="surface-panel p-5 lg:col-span-2">
        <h2 className="font-heading text-2xl text-ink">Share of voice</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Brand vs competitors across tracked AI answers.
        </p>
        <ChartContainer config={chartConfig} className="mt-4 h-[300px] w-full">
          <LineChart data={sovData} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} unit="%" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
            <Line
              type="monotone"
              dataKey="brand"
              stroke="var(--color-brand)"
              strokeWidth={2.5}
              dot={false}
            />
            {competitorNames.map((name) => {
              const key = competitorKey(name);
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={`var(--color-${key})`}
                  strokeWidth={1.5}
                  dot={false}
                />
              );
            })}
          </LineChart>
        </ChartContainer>
      </div>

      <div className="surface-panel p-5">
        <h2 className="font-heading text-2xl text-ink">Average ranking position</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Lower is better — first mention wins the answer.
        </p>
        <ChartContainer config={chartConfig} className="mt-4 h-[280px] w-full">
          <LineChart data={rankingData} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="date" tickLine={false} axisLine={false} />
            <YAxis reversed tickLine={false} axisLine={false} domain={[1, 5]} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Line
              type="monotone"
              dataKey="brand"
              stroke="var(--color-brand)"
              strokeWidth={2.5}
              dot={false}
            />
            {competitorNames.slice(0, 2).map((name) => {
              const key = competitorKey(name);
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={`var(--color-${key})`}
                  strokeWidth={1.5}
                  dot={false}
                />
              );
            })}
          </LineChart>
        </ChartContainer>
      </div>

      <div className="surface-panel p-5">
        <h2 className="font-heading text-2xl text-ink">Sentiment mix</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tone of AI mentions for your brand and competitors.
        </p>
        <ChartContainer config={sentimentConfig} className="mt-4 h-[280px] w-full">
          <BarChart data={sentiment} margin={{ left: 8, right: 8, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="brand" tickLine={false} axisLine={false} />
            <YAxis tickLine={false} axisLine={false} unit="%" />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Legend />
            <Bar dataKey="positive" stackId="a" fill="var(--color-positive)" />
            <Bar dataKey="neutral" stackId="a" fill="var(--color-neutral)" />
            <Bar
              dataKey="negative"
              stackId="a"
              fill="var(--color-negative)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}
