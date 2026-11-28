import { connection } from "next/server";
import { PromptExplorer } from "@/components/explorer/prompt-explorer";
import { getClusters, getDashboardSummary, getPrompts } from "@/lib/data";

export default async function ExplorerPage() {
  await connection();
  const [prompts, clusters, summary] = await Promise.all([
    getPrompts(),
    getClusters(),
    getDashboardSummary(),
  ]);

  return (
    <div className="space-y-8 animate-rise">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-harbor">Prompt explorer</p>
        <h1 className="mt-2 font-heading text-4xl text-ink text-balance">
          Find the questions AI engines already answer.
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Discovery + enrichment pipeline results ({summary.sources.discovery}/
          {summary.sources.enrichment}). {summary.promptCount} prompts · avg
          opportunity {summary.avgOpportunity}.
        </p>
      </div>
      <PromptExplorer initialPrompts={prompts} clusters={clusters} />
    </div>
  );
}
