"use client";

import { useState } from "react";
import type { ContentFormat, Opportunity } from "@/lib/models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const formats: Array<ContentFormat | "all"> = [
  "all",
  "blog",
  "comparison",
  "faq",
  "landing",
];

export function OpportunityList({ opportunities }: { opportunities: Opportunity[] }) {
  const [format, setFormat] = useState<ContentFormat | "all">("all");
  const [activeId, setActiveId] = useState(opportunities[0]?.id ?? "");

  const filtered =
    format === "all"
      ? opportunities
      : opportunities.filter((item) => item.format === format);

  const active =
    filtered.find((item) => item.id === activeId) ?? filtered[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {formats.map((value) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={format === value ? "default" : "outline"}
            onClick={() => {
              setFormat(value);
              const next =
                value === "all"
                  ? opportunities[0]
                  : opportunities.find((o) => o.format === value);
              if (next) setActiveId(next.id);
            }}
            className="capitalize"
          >
            {value === "all" ? "All formats" : value}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-3">
          {filtered.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={cn(
                "surface-panel w-full p-5 text-left transition hover:border-harbor/40",
                active?.id === item.id && "border-harbor/50 ring-1 ring-harbor/30",
                "animate-rise",
              )}
              style={{ animationDelay: `${index * 0.06}s` }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge variant="secondary" className="capitalize">
                    {item.format}
                  </Badge>
                  <h3 className="mt-2 font-heading text-xl text-ink">{item.title}</h3>
                </div>
                <p className="font-heading text-2xl text-harbor">{item.opportunityScore}</p>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{item.gapReason}</p>
              <p className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
                {item.cluster}
              </p>
            </button>
          ))}
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No opportunities in this format.</p>
          ) : null}
        </div>

        {active ? (
          <div className="surface-panel p-6 animate-rise-delay-1">
            <p className="text-xs uppercase tracking-[0.16em] text-harbor">Content brief</p>
            <h2 className="mt-2 font-heading text-3xl text-ink text-balance">
              {active.brief.headline}
            </h2>
            <p className="mt-3 text-muted-foreground">{active.brief.angle}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Audience
                </p>
                <p className="mt-1 text-sm">{active.brief.targetAudience}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">CTA</p>
                <p className="mt-1 text-sm">{active.brief.cta}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Outline</p>
              <ol className="mt-2 space-y-2">
                {active.brief.outline.map((step, i) => (
                  <li key={step} className="flex gap-3 text-sm">
                    <span className="font-heading text-harbor">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {active.brief.mustMention.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>

            <div className="mt-4">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">
                Competitor wins to counter
              </p>
              <p className="mt-1 text-sm">{active.brief.competitorWins.join(" · ")}</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
