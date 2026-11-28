import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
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
  getSovHistory,
} from "@/lib/data";

export default function TrackingPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading mentions</p>}>
      <TrackingContent />
    </Suspense>
  );
}

async function TrackingContent() {
  await connection();
  const [brand, summary, mentions, sov] = await Promise.all([
    getBrand(),
    getDashboardSummary(),
    getMentions(),
    getSovHistory(),
  ]);
  const latest = sov[sov.length - 1];
  const shares = latest
    ? [
        { name: brand.name, share: latest.brand, lead: true },
        ...Object.entries(latest.competitors).map(([name, share]) => ({
          name,
          share,
          lead: false,
        })),
      ].sort((a, b) => b.share - a.share)
    : [];
  const brandRows = mentions.filter((mention) => mention.brandName === brand.name);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl text-foreground">Mentions</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Share of the AI Overview answers that name {brand.name}. Source{" "}
            {summary.sources.visibility}.
          </p>
        </div>
        <RefreshVisibilityButton />
      </div>

      {shares.length === 0 ? (
        <div className="surface-panel p-6">
          <p className="text-sm text-muted-foreground">
            No mention check yet.{" "}
            <Link href="/onboarding" className="text-foreground underline">
              Run research
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="surface-panel p-6">
            <p className="text-sm text-muted-foreground">Named in this answer set</p>
            <ul className="mt-4 space-y-3">
              {shares.map((row) => (
                <li key={row.name} className="grid grid-cols-[140px_1fr_48px] items-center gap-3">
                  <span className="truncate text-sm text-foreground">{row.name}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${Math.max(row.share, row.share ? 2 : 0)}%`,
                        background: row.lead ? "var(--harbor)" : "#d4d4d4",
                      }}
                    />
                  </span>
                  <span className="tabular text-right text-sm text-foreground">
                    {row.share}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface-panel flex flex-col justify-between p-6">
            <p className="text-sm text-muted-foreground">
              {brand.name} share
            </p>
            <p className="tabular mt-6 text-4xl text-foreground">
              {latest?.brand ?? 0}%
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              of {brandRows.length} questions in the latest check
            </p>
          </div>
        </div>
      )}

      <div className="surface-panel overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-base font-medium text-foreground">Questions</h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Question</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Named</TableHead>
              <TableHead>Note</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {brandRows.slice(0, 24).map((mention) => (
              <TableRow key={mention.id}>
                <TableCell className="max-w-md font-medium">{mention.promptText}</TableCell>
                <TableCell>{mention.engine}</TableCell>
                <TableCell>
                  <Badge variant="secondary">
                    {mention.mentioned ? "Yes" : "No"}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-sm text-muted-foreground">
                  {mention.snippet}
                </TableCell>
              </TableRow>
            ))}
            {brandRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-muted-foreground">
                  Mentions show up after a research run.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
