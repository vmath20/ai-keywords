import { connection } from "next/server";
import { OpportunityList } from "@/components/opportunities/opportunity-list";
import { RefreshOpportunitiesButton } from "@/components/opportunities/refresh-opportunities-button";
import { getDashboardSummary, getOpportunities } from "@/lib/data";

export default async function OpportunitiesPage() {
  await connection();
  const [opportunities, summary] = await Promise.all([
    getOpportunities(),
    getDashboardSummary(),
  ]);

  return (
    <div className="space-y-8 animate-rise">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-harbor">Recommendations</p>
          <h1 className="mt-2 font-heading text-4xl text-ink text-balance">
            Content opportunities with ready briefs
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Scored with demand × visibility gap × intent × competition (
            {summary.sources.opportunities}). {summary.opportunityCount} opportunities
            in the current research session.
          </p>
        </div>
        <RefreshOpportunitiesButton />
      </div>
      <OpportunityList opportunities={opportunities} />
    </div>
  );
}
