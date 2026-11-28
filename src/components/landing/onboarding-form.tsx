"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Globe2, LoaderCircle, Sparkles } from "lucide-react";
import {
  previewWebsiteCrawl,
  submitOnboarding,
} from "@/app/onboarding/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

type IntakeSummary = {
  url: string;
  title: string;
  product: string;
  positioning: string;
  features: string[];
  audience: string[];
  useCases: string[];
  competitorsHint: string[];
  source: "firecrawl" | "mock";
  extractedAt: string;
};

export function OnboardingForm() {
  const router = useRouter();
  const [pendingCrawl, startCrawl] = useTransition();
  const [pendingResearch, startResearch] = useTransition();
  const [intake, setIntake] = useState<IntakeSummary | null>(null);
  const [crawlNote, setCrawlNote] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onCrawl(formData: FormData) {
    setError(null);
    setSummary(null);
    startCrawl(async () => {
      const result = await previewWebsiteCrawl(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setIntake(result.intake);
      setCrawlNote(
        result.crawl.note ||
          (result.intake.source === "mock"
            ? "Mock crawl — bind FIRECRAWL_API_KEY for live intake."
            : "Live Firecrawl intake ready."),
      );
    });
  }

  function onSubmit(formData: FormData) {
    setError(null);
    startResearch(async () => {
      // Ensure crawl exists before research so discovery is grounded.
      let activeIntake = intake;
      if (!activeIntake) {
        const preview = await previewWebsiteCrawl(formData);
        if (!preview.ok) {
          setError(preview.error);
          return;
        }
        activeIntake = preview.intake;
        setIntake(preview.intake);
        setCrawlNote(
          preview.crawl.note ||
            (preview.intake.source === "mock"
              ? "Mock crawl — bind FIRECRAWL_API_KEY for live intake."
              : "Live Firecrawl intake ready."),
        );
      }

      formData.set("intakeJson", JSON.stringify(activeIntake));
      const result = await submitOnboarding(formData);
      setSummary(
        `Prepared ${result.promptCount} prompts + ${result.opportunityCount} opportunities for ${result.brand.name} from crawl (${result.crawlSource}) → discovery ${result.sources.discovery} → visibility ${result.sources.visibility}${result.usingMocks ? " — mock-first mode" : ""}.`,
      );
      router.push("/explorer");
    });
  }

  const busy = pendingCrawl || pendingResearch;

  return (
    <div className="space-y-5">
      <form action={onCrawl} className="surface-panel space-y-5 p-6 md:p-8">
        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            name="website"
            type="url"
            placeholder="https://yoursite.com"
            defaultValue="https://signalboard.example"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brandName">Brand name</Label>
          <Input
            id="brandName"
            name="brandName"
            placeholder="Acme"
            defaultValue="Signalboard"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="topic">Topic / positioning focus</Label>
          <Textarea
            id="topic"
            name="topic"
            rows={3}
            placeholder="AI project management for product teams"
            defaultValue="AI project management for product teams"
            required
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            size="lg"
            variant="outline"
            className="gap-2"
            disabled={busy}
          >
            {pendingCrawl ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Crawling site…
              </>
            ) : (
              <>
                <Globe2 className="size-4" />
                Preview crawl
              </>
            )}
          </Button>
          <Button
            type="submit"
            size="lg"
            className="gap-2"
            disabled={busy}
            formAction={onSubmit}
          >
            {pendingResearch ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                {intake ? "Running research…" : "Crawling, then researching…"}
              </>
            ) : (
              <>
                <Sparkles className="size-4" />
                Generate prompt map
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {summary ? (
          <p className="text-sm text-harbor animate-rise">{summary}</p>
        ) : null}
      </form>

      {intake ? (
        <div className="surface-panel space-y-4 p-6 animate-rise md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-harbor">
                Crawl summary
              </p>
              <h2 className="mt-1 font-heading text-2xl text-ink">
                {intake.product}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{intake.title}</p>
            </div>
            <Badge variant="secondary" className="capitalize">
              {intake.source}
            </Badge>
          </div>

          <p className="text-sm leading-relaxed text-foreground/90">
            {intake.positioning}
          </p>

          {crawlNote ? (
            <p className="text-xs text-muted-foreground">{crawlNote}</p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <IntakeList label="Features" items={intake.features} />
            <IntakeList label="Audience" items={intake.audience} />
            <IntakeList label="Use cases" items={intake.useCases} />
            <IntakeList label="Competitor hints" items={intake.competitorsHint} />
          </div>

          {pendingResearch ? (
            <p className="inline-flex items-center gap-2 text-sm text-harbor">
              <LoaderCircle className="size-4 animate-spin" />
              Feeding crawl into discovery, visibility, and opportunities…
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              This intake seeds prompt discovery (features, audience, use cases,
              positioning) — not a separate dead-end.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

function IntakeList({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {items.slice(0, 5).map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-harbor" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
