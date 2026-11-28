import { Suspense } from "react";
import { connection } from "next/server";
import { OpportunityList } from "@/components/opportunities/opportunity-list";
import { RefreshOpportunitiesButton } from "@/components/opportunities/refresh-opportunities-button";
import { getDashboardSummary, getOpportunities } from "@/lib/data";

export default function OpportunitiesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading briefs</p>}>
      <OpportunitiesContent />
    </Suspense>
  );
}

async function OpportunitiesContent() {
  await connection();
  const [opportunities, summary] = await Promise.all([
    getOpportunities(),
    getDashboardSummary(),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl text-foreground">Briefs</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {summary.opportunityCount
              ? `${summary.opportunityCount} briefs, scored from volume, the mention gap, intent, and estimated difficulty.`
              : "Briefs show up after a research run."}{" "}
            Writer {summary.sources.opportunities}.
          </p>
        </div>
        <RefreshOpportunitiesButton />
      </div>
      <OpportunityList opportunities={opportunities} />
    </div>
  );
}
