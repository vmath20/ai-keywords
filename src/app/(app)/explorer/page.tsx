import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PromptExplorer } from "@/components/explorer/prompt-explorer";
import { getClusters, getDashboardSummary, getPrompts } from "@/lib/data";

export default function ExplorerPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading prompts</p>}>
      <ExplorerContent />
    </Suspense>
  );
}

async function ExplorerContent() {
  await connection();
  const [prompts, clusters, summary] = await Promise.all([
    getPrompts(),
    getClusters(),
    getDashboardSummary(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-foreground">Prompts</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          {summary.promptCount
            ? `${summary.promptCount} questions. Discovery ${summary.sources.discovery}, volume ${summary.sources.enrichment}.`
            : "No research in this workspace yet."}
        </p>
        {summary.notes.length ? (
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {summary.notes[summary.notes.length - 1]}
          </p>
        ) : null}
        {summary.promptCount === 0 ? (
          <Link
            href="/onboarding"
            className="mt-4 inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm text-primary-foreground"
          >
            Research a site
          </Link>
        ) : null}
      </div>
      {summary.promptCount ? (
        <PromptExplorer initialPrompts={prompts} clusters={clusters} />
      ) : null}
    </div>
  );
}
