import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sampleRows = [
  { prompt: "best seo tools for a small team", volume: "5,662", named: "Ahrefs, Semrush" },
  { prompt: "ahrefs vs semrush for content", volume: "1,840", named: "Ahrefs" },
  { prompt: "how to get cited in AI overviews", volume: "960", named: "—" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-8">
        <p className="text-base font-medium tracking-normal text-foreground">AI Keywords</p>
        <Link
          href="/explorer"
          className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          Workspace
        </Link>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-[1440px] items-center gap-12 px-8 pb-16 lg:grid-cols-2">
        <div className="max-w-xl animate-rise">
          <h1 className="font-heading text-5xl leading-[1.05] text-foreground md:text-6xl">
            See which AI answers name your brand
          </h1>
          <p className="mt-6 max-w-md text-lg leading-7 text-secondary-foreground">
            Crawl a site, list the questions in Google AI Overviews, and check
            whether the answer cites you or a competitor.
          </p>
          <div className="mt-8 flex items-center gap-6">
            <Link
              href="/onboarding"
              className={cn(buttonVariants({ size: "lg" }), "h-12 px-5")}
            >
              Research a site
            </Link>
            <Link
              href="/explorer"
              className="text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
            >
              Open the workspace
            </Link>
          </div>
        </div>

        <div className="surface-panel overflow-hidden animate-rise">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <p className="text-sm text-foreground">Example output</p>
            <p className="tabular text-xs text-muted-foreground">AI volume · US</p>
          </div>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">
                <th className="px-5 py-3 font-normal">Question</th>
                <th className="px-5 py-3 text-right font-normal">Volume</th>
                <th className="hidden px-5 py-3 font-normal sm:table-cell">Named</th>
              </tr>
            </thead>
            <tbody>
              {sampleRows.map((row, index) => (
                <tr key={row.prompt} className="border-t border-border">
                  <td className="relative px-5 py-4 text-foreground">
                    {index === 0 ? (
                      <span className="absolute inset-y-3 left-0 w-0.5 bg-harbor" />
                    ) : null}
                    {row.prompt}
                  </td>
                  <td className="tabular px-5 py-4 text-right text-foreground">
                    {row.volume}
                  </td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">
                    {row.named}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
