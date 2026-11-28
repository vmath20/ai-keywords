"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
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
  const formRef = useRef<HTMLFormElement>(null);
  const [pendingCrawl, startCrawl] = useTransition();
  const [pendingResearch, startResearch] = useTransition();
  const [intake, setIntake] = useState<IntakeSummary | null>(null);
  const [crawlNote, setCrawlNote] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function readForm() {
    const form = formRef.current;
    if (!form || !form.reportValidity()) return null;
    return new FormData(form);
  }

  function onCrawl() {
    const formData = readForm();
    if (!formData) return;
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
            ? "Demo crawl. Add FIRECRAWL_API_KEY for a live read."
            : "Page read. Check the summary, then run research."),
      );
    });
  }

  function onSubmit() {
    const formData = readForm();
    if (!formData) return;
    setError(null);
    startResearch(async () => {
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
              ? "Demo crawl. Add FIRECRAWL_API_KEY for a live read."
              : "Page read."),
        );
      }

      formData.set("intakeJson", JSON.stringify(activeIntake));
      const result = await submitOnboarding(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSummary(
        `${result.promptCount} prompts and ${result.opportunityCount} briefs for ${result.brand.name}.`,
      );
      router.push("/explorer");
    });
  }

  const busy = pendingCrawl || pendingResearch;

  return (
    <div className="space-y-5">
      <form ref={formRef} className="surface-panel space-y-5 p-6" onSubmit={(event) => event.preventDefault()}>
        <div className="space-y-2">
          <Label htmlFor="website">Website</Label>
          <Input
            id="website"
            name="website"
            type="url"
            placeholder="https://yoursite.com"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brandName">Brand name</Label>
          <Input
            id="brandName"
            name="brandName"
            placeholder="Ahrefs"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="topic">Category people ask about</Label>
          <Textarea
            id="topic"
            name="topic"
            rows={2}
            placeholder="seo tools"
            required
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="h-11 px-4"
            disabled={busy}
            onClick={onCrawl}
          >
            {pendingCrawl ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Reading the page
              </span>
            ) : (
              "Preview the page"
            )}
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-11 px-4"
            disabled={busy}
            onClick={onSubmit}
          >
            {pendingResearch ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="size-4 animate-spin" />
                Running research
              </span>
            ) : (
              "Run research"
            )}
          </Button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {summary ? (
          <p className="text-sm text-muted-foreground">{summary}</p>
        ) : null}
      </form>

      {intake ? (
        <div className="surface-panel space-y-4 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">From the page</p>
              <h2 className="mt-1 font-heading text-2xl text-foreground">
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
            <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle className="size-4 animate-spin" />
              Drafting prompts, then checking volume and AI Overview mentions
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              This summary is what the prompt draft is grounded in.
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
      <p className="text-sm text-muted-foreground">{label}</p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {items.slice(0, 5).map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground/30" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
