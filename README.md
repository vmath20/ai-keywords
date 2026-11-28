# AI Keywords

Modern SaaS for **AI-search keyword research** — discover prompts people ask ChatGPT, Claude, Gemini, and Perplexity, track brand visibility, and turn gaps into content briefs.

## Stack

- Next.js App Router
- Tailwind CSS + shadcn/ui
- Recharts
- Provider adapters for DataForSEO, OpenAI/Anthropic, and Firecrawl
- File-backed research session cache (`.data/research-session.json`)

## Quick start

```bash
cd ai-keywords
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Production build:

```bash
npm run build
npm start
```

## Screens

| Route | Purpose |
| --- | --- |
| `/` | Landing + auth placeholder |
| `/onboarding` | Enter website / brand / topic → full research pipeline |
| `/explorer` | Prompt table + NL search / filters (calls research APIs) |
| `/tracking` | SOV, ranking, sentiment, competitor charts |
| `/citations` | Citation analysis |
| `/opportunities` | Scored recommendations + content briefs |
| `/trends` | Historical demand / visibility / citation charts |

## Research APIs

| Method | Path | Behavior |
| --- | --- | --- |
| `GET` | `/api/research` | Current research session + provider status |
| `POST` | `/api/research/crawl` | Firecrawl (or mock) → structured website intake |
| `POST` | `/api/research/discover` | Seed → crawl intake → LLM prompts → cluster → enrich (`full: true` runs visibility + opportunities too) |
| `GET/POST` | `/api/research/search` | NL filter; `expand: true` discovers additional prompts |
| `GET` | `/api/research/prompts` | Prompts + clusters from the session |
| `GET/POST` | `/api/research/visibility` | Read or refresh mentions / SOV / sentiment / citations / trends |
| `GET/POST` | `/api/research/opportunities` | Read or rescore opportunities + briefs |

Onboarding previews crawl intake (product, features, audience, use cases, positioning), then runs `runFullResearch()` with that intake as the discovery seed.

## Environment variables

Copy `.env.example` to `.env.local` and bind secrets in your host (never paste them into chat or commit them).

**Required for live providers (MVP):**

| Variable | Used for |
| --- | --- |
| `OPENROUTER_API_KEY` | Primary LLM (brand extract, prompt discovery, briefs) via `https://openrouter.ai/api/v1` |
| `FIRECRAWL_API_KEY` | Website crawl intake |
| `DATAFORSEO_LOGIN` | DataForSEO API login (enrichment + visibility) |
| `DATAFORSEO_PASSWORD` | DataForSEO API password |

**Optional / fallbacks:**

| Variable | Used for |
| --- | --- |
| `OPENROUTER_MODEL` | OpenRouter model id (default `openai/gpt-4o-mini`) |
| `OPENAI_API_KEY` | Fallback LLM when OpenRouter is unset |
| `OPENAI_MODEL` | OpenAI model override (default `gpt-4o-mini`) |
| `ANTHROPIC_API_KEY` | Fallback LLM when OpenRouter and OpenAI are unset |
| `ANTHROPIC_MODEL` | Anthropic model override |
| `NEXT_PUBLIC_SUPABASE_URL` | Auth/data (later) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth/data (later) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side Supabase (later) |
| `STRIPE_SECRET_KEY` | Billing (later) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Billing (later) |

Deploy on Vercel with `vercel.json` (Next.js framework defaults). Bind the same env names in the Vercel project settings — do not commit `.env.local`.

## How mocks vs live switch

Adapters in `src/lib/providers/`:

| Module | Live when | Otherwise |
| --- | --- | --- |
| `firecrawl.ts` | `FIRECRAWL_API_KEY` set | Mock crawl markdown |
| `openai.ts` (LLM) | Prefer `OPENROUTER_API_KEY`, else `OPENAI_API_KEY`, else `ANTHROPIC_API_KEY` | Deterministic mock prompts / briefs |
| `dataforseo.ts` | `DATAFORSEO_LOGIN` + `DATAFORSEO_PASSWORD` | Mock enrichment + simulated visibility |

Live calls use real HTTPS endpoints. **If a live call fails (auth, plan, schema), adapters fall back to mock/simulated output** so the UI stays demoable. A banner shows while any provider is unset.

Persistence: `src/lib/store/research-store.ts` keeps an in-memory copy and writes `.data/research-session.json` (gitignored). First read seeds from `src/lib/mock-data.ts`.

## Pipelines

```
src/lib/pipelines/
  intake.ts         # Firecrawl/mock → product/features/audience/use cases/positioning
  discovery.ts      # intake → LLM prompts → cluster → DataForSEO enrich
  visibility.ts     # AI answers → mentions, SOV, ranking, sentiment, citations
  opportunities.ts  # demand × gap × intent × competition → briefs
  research.ts       # full end-to-end orchestrator
```

Opportunity score: `0.35·demand + 0.35·visibilityGap + 0.20·intent + 0.10·(100−difficulty)`.

## Project layout

```
src/
  app/                 # screens + /api/research/*
  components/          # UI + feature panels
  lib/
    models.ts
    mock-data.ts
    data.ts            # session-backed accessors for screens
    store/             # file + memory research session
    pipelines/         # discovery, visibility, opportunities
    providers/         # DataForSEO, OpenAI, Firecrawl adapters
```

## Notes

- Auth on the landing page remains a placeholder until Supabase / Cursor identity.
- Confirm DataForSEO commercial redistribution terms before shipping paid data displays.
