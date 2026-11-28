"use client";

import { useDeferredValue, useEffect, useMemo, useState, useTransition } from "react";
import { LoaderCircle, Search, Sparkles } from "lucide-react";
import type { Prompt } from "@/lib/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const intents = [
  "all",
  "informational",
  "commercial",
  "transactional",
  "navigational",
  "comparison",
] as const;

const trends = ["all", "rising", "stable", "declining"] as const;

function trendTone(trend: Prompt["trend"]) {
  if (trend === "rising") return "bg-chart-5/15 text-chart-5 border-chart-5/30";
  if (trend === "declining") return "bg-chart-3/15 text-chart-3 border-chart-3/30";
  return "bg-muted text-muted-foreground";
}

function opportunityTone(score: number) {
  if (score >= 85) return "text-harbor font-semibold";
  if (score >= 70) return "text-foreground";
  return "text-muted-foreground";
}

export function PromptExplorer({
  initialPrompts,
  clusters,
}: {
  initialPrompts: Prompt[];
  clusters: string[];
}) {
  const [query, setQuery] = useState("");
  const [cluster, setCluster] = useState("all");
  const [intent, setIntent] = useState<(typeof intents)[number]>("all");
  const [trend, setTrend] = useState<(typeof trends)[number]>("all");
  const [prompts, setPrompts] = useState(initialPrompts);
  const [availableClusters, setAvailableClusters] = useState(clusters);
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/research/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: deferredQuery, expand: false }),
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          prompts: Prompt[];
        };
        setPrompts(data.prompts);
      } catch {
        // ignore aborted / network blips; local filters still work on last set
      }
    }, 220);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [deferredQuery]);

  const filtered = useMemo(() => {
    return prompts.filter((prompt) => {
      if (cluster !== "all" && prompt.cluster !== cluster) return false;
      if (intent !== "all" && prompt.intent !== intent) return false;
      if (trend !== "all" && prompt.trend !== trend) return false;
      return true;
    });
  }, [prompts, cluster, intent, trend]);

  function expandSearch() {
    startTransition(async () => {
      setStatus(null);
      const response = await fetch("/api/research/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, expand: true }),
      });
      const data = (await response.json()) as {
        prompts: Prompt[];
        expanded?: boolean;
        count: number;
      };
      setPrompts(data.prompts);
      setStatus(
        data.expanded
          ? `Expanded discovery — ${data.count} matching prompts.`
          : `Filtered ${data.count} prompts from the research session.`,
      );

      const refresh = await fetch("/api/research/prompts");
      if (refresh.ok) {
        const payload = (await refresh.json()) as { clusters: string[] };
        setAvailableClusters(payload.clusters);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="surface-panel p-5 md:p-6">
        <label htmlFor="nl-search" className="text-sm font-medium text-ink">
          Natural-language search
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="nl-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try “prompts about project management tools” or “comparison rising”'
              className="h-12 pl-10 text-base"
            />
          </div>
          <Button
            type="button"
            size="lg"
            className="gap-2"
            disabled={pending || !query.trim()}
            onClick={expandSearch}
          >
            {pending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            Discover more
          </Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Search hits `/api/research/search` against the persisted research session.
          “Discover more” expands via the LLM/mock discovery path.
        </p>
        {status ? <p className="mt-2 text-sm text-harbor">{status}</p> : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <Select
          value={cluster}
          onValueChange={(v) => {
            if (v) setCluster(v);
          }}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Cluster" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All clusters</SelectItem>
            {availableClusters.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={intent}
          onValueChange={(v) => {
            if (v) setIntent(v as (typeof intents)[number]);
          }}
        >
          <SelectTrigger className="w-[170px]">
            <SelectValue placeholder="Intent" />
          </SelectTrigger>
          <SelectContent>
            {intents.map((value) => (
              <SelectItem key={value} value={value}>
                {value === "all" ? "All intents" : value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={trend}
          onValueChange={(v) => {
            if (v) setTrend(v as (typeof trends)[number]);
          }}
        >
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Trend" />
          </SelectTrigger>
          <SelectContent>
            {trends.map((value) => (
              <SelectItem key={value} value={value}>
                {value === "all" ? "All trends" : value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <p className="ml-auto self-center text-sm text-muted-foreground">
          {filtered.length} prompt{filtered.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="surface-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[280px]">Prompt</TableHead>
              <TableHead>Demand</TableHead>
              <TableHead>Trend</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Intent</TableHead>
              <TableHead>Opportunity</TableHead>
              <TableHead>Cluster</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((prompt) => (
              <TableRow key={prompt.id}>
                <TableCell>
                  <p className="font-medium text-ink">{prompt.text}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {prompt.engines.join(" · ")}
                  </p>
                </TableCell>
                <TableCell>{prompt.demand.toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={trendTone(prompt.trend)}>
                    {prompt.trend} {prompt.trendDelta > 0 ? "+" : ""}
                    {prompt.trendDelta}%
                  </Badge>
                </TableCell>
                <TableCell>{prompt.difficulty}</TableCell>
                <TableCell className="capitalize">{prompt.intent}</TableCell>
                <TableCell className={opportunityTone(prompt.opportunity)}>
                  {prompt.opportunity}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{prompt.cluster}</Badge>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  No prompts match this search. Try a broader phrase or Discover more.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
