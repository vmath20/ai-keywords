import { getProviderStatus } from "@/lib/data";

export function MockBanner() {
  const status = getProviderStatus();
  if (!status.usingMocks) return null;

  const missing = [
    !status.dataforseo && "DataForSEO",
    !(status.openrouter || status.openai || status.anthropic) &&
      "OpenRouter/OpenAI/Anthropic",
    !status.firecrawl && "Firecrawl",
  ].filter(Boolean);

  return (
    <div className="border-b border-accent/30 bg-accent/20 px-4 py-2 text-center text-sm text-accent-foreground">
      Demo mode — sample data is active
      {missing.length ? ` (unset: ${missing.join(", ")})` : ""}. Bind env secrets to
      switch providers live.
    </div>
  );
}
