import { connection } from "next/server";
import { TrackingCharts } from "@/components/tracking/tracking-charts";
import { RefreshVisibilityButton } from "@/components/tracking/refresh-visibility-button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  getBrand,
  getDashboardSummary,
  getMentions,
  getRankingHistory,
  getSentiment,
  getSovHistory,
} from "@/lib/data";

export default async function TrackingPage() {
  await connection();
  const [brand, summary, mentions, sov, rankings, sentiment] = await Promise.all([
    getBrand(),
    getDashboardSummary(),
    getMentions(),
    getSovHistory(),
    getRankingHistory(),
    getSentiment(),
  ]);
  const latestSov = sov[sov.length - 1];

  return (
    <div className="space-y-8 animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-harbor">Brand tracking</p>
          <h1 className="mt-2 font-heading text-4xl text-ink text-balance">
            Visibility across AI answers
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Share of voice, ranking, and sentiment for {brand.name} vs{" "}
            {brand.competitors.join(", ")}. Source: {summary.sources.visibility}.
          </p>
        </div>
        <RefreshVisibilityButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Share of voice</p>
          <p className="mt-2 font-heading text-4xl text-harbor">{latestSov?.brand ?? 0}%</p>
        </div>
        <div className="surface-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Brand mentions</p>
          <p className="mt-2 font-heading text-4xl text-ink">{summary.brandMentions}</p>
        </div>
        <div className="surface-panel p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Avg position</p>
          <p className="mt-2 font-heading text-4xl text-ink">
            {(rankings[rankings.length - 1]?.brand ?? 0).toFixed(1)}
          </p>
        </div>
      </div>

      <TrackingCharts
        brandName={brand.name}
        sov={sov}
        rankings={rankings}
        sentiment={sentiment}
      />

      <div className="surface-panel overflow-hidden">
        <div className="border-b border-border/70 px-5 py-4">
          <h2 className="font-heading text-2xl text-ink">Recent mentions</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Brand</TableHead>
              <TableHead>Prompt</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Sentiment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mentions.slice(0, 24).map((mention) => (
              <TableRow key={mention.id}>
                <TableCell className="font-medium">{mention.brandName}</TableCell>
                <TableCell className="max-w-md truncate">{mention.promptText}</TableCell>
                <TableCell>{mention.engine}</TableCell>
                <TableCell>
                  {mention.mentioned ? mention.position ?? "—" : "Not mentioned"}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="capitalize">
                    {mention.sentiment}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
