import { getProviderStatus } from "@/lib/data";

export function MockBanner() {
  const status = getProviderStatus();
  if (!status.usingMocks) return null;

  const missing = [
    !status.dataforseo && "DataForSEO",
    !(status.openrouter || status.openai || status.anthropic) && "an LLM key",
    !status.firecrawl && "Firecrawl",
  ].filter(Boolean);

  return (
    <div className="border-b border-border bg-secondary px-4 py-2 text-center text-sm text-secondary-foreground">
      Demo data is on
      {missing.length ? ` until ${missing.join(", ")} is set` : ""}.
    </div>
  );
}
