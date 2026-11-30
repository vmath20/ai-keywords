"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction, useMutation, useQuery, useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { PENDING_SITE_KEY, errorText, siteOrigin } from "@/lib/pending-site";
import { BrandMark, ProductPreview, Studio } from "@/components/studio/chrome";
import { PromptBoard } from "./prompt-board";
import { brandNameKey, cleanDomain, useBrandLogos, useNamedLogos } from "./use-logos";

type Step = "referral" | "describe" | "market" | "prompts" | "check" | "paywall";

const sources = [
  "ChatGPT",
  "Claude",
  "Gemini",
  "Perplexity",
  "Google search",
  "LinkedIn",
  "X",
  "Reddit",
  "A friend or colleague",
  "Newsletter or podcast",
  "Other",
];

const dotFor: Record<Step, number> = {
  referral: 1,
  describe: 2,
  market: 3,
  prompts: 4,
  check: 5,
  paywall: 6,
};

function BackIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M10 3.5 5.5 8 10 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wizard() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const projects = useQuery(api.projects.listMine, isAuthenticated ? {} : "skip");
  const readWebsite = useAction(api.intake.readWebsite);
  const markReady = useMutation(api.projects.markReady);
  const openPaywall = useMutation(api.projects.openPaywall);
  const { signOut } = useAuthActions();
  const [step, setStep] = useState<Step | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [activeDomain, setActiveDomain] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const pending = sessionStorage.getItem(PENDING_SITE_KEY);
    if (pending) {
      try {
        setActiveDomain(siteOrigin(pending).domain);
      } catch {
        sessionStorage.removeItem(PENDING_SITE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (projects === undefined || !activeDomain) return;
    if (projects.some((project) => project.domain === activeDomain)) return;
    const pending = sessionStorage.getItem(PENDING_SITE_KEY);
    if (!pending) return;
    const lock = `reading:${activeDomain}:${attempt}`;
    if (sessionStorage.getItem("ai-keywords-read-lock") === lock) return;
    sessionStorage.setItem("ai-keywords-read-lock", lock);
    setReading(true);
    setError("");
    void readWebsite({ website: pending })
      .catch((caught) => {
        sessionStorage.removeItem("ai-keywords-read-lock");
        setError(errorText(caught));
      })
      .finally(() => setReading(false));
  }, [activeDomain, attempt, projects, readWebsite]);

  const project = projects?.find((item) => item.domain === activeDomain) ?? projects?.[0] ?? null;

  useEffect(() => {
    if (!project || step) return;
    const stored = project.step === "ready" ? "prompts" : project.step;
    setStep(stored);
  }, [project, step]);

  const promptRows = useQuery(api.prompts.list, project ? { projectId: project._id } : "skip");
  const logoMap = useBrandLogos([
    project?.domain,
    ...(project?.competitors.map((item) => item.domain) ?? []),
  ]);
  const companyLogo = (project && logoMap[project.domain]) || project?.logoUrl || null;

  if (!isAuthenticated) {
    return (
      <Studio step={1} preview={<ProductPreview name="Keyword Ninja" variant="overview" />}>
        <p className="studio-copy">
          {isLoading ? "Signing you in…" : <Link href="/login">Sign in to continue.</Link>}
        </p>
      </Studio>
    );
  }

  const current = step ?? "referral";
  return (
    <Studio
      step={dotFor[current]}
      onSignOut={() => void signOut()}
      preview={
        <ProductPreview
          name={project?.name || activeDomain || "Your company"}
          domain={project?.domain || activeDomain}
          logoUrl={companyLogo}
          variant={current === "prompts" ? "topics" : current === "market" ? "market" : "overview"}
          topics={[
            ...new Set([
              ...(project?.customTopics ?? []),
              ...(promptRows ?? []).map((row) => row.category),
            ]),
          ]}
          competitors={(project?.competitors ?? []).map((item) => ({
            name: item.name,
            logoUrl: logoMap[cleanDomain(item.domain)] ?? null,
          }))}
        />
      }
    >
      {reading ? <p className="studio-copy">Reading the homepage, about, pricing, and product pages…</p> : null}
      {error ? (
        <p className="prompt-error">
          {error}{" "}
          <button type="button" className="text-link" onClick={() => setAttempt((value) => value + 1)}>
            Try again
          </button>
        </p>
      ) : null}
      {projects === undefined ? <p className="studio-copy">Loading your project…</p> : null}
      {projects && !project && !reading ? (
        <WebsiteCapture
          onStart={(origin, domain) => {
            sessionStorage.setItem(PENDING_SITE_KEY, origin);
            setActiveDomain(domain);
            setStep(null);
          }}
        />
      ) : null}
      {project && current === "referral" ? (
        <ReferralStep projectId={project._id} onContinue={() => setStep("describe")} />
      ) : null}
      {project && current === "describe" ? (
        <DescribeStep projectId={project._id} onBack={() => setStep("referral")} onContinue={() => setStep("market")} />
      ) : null}
      {project && current === "market" ? (
        <MarketStep
          projectId={project._id}
          logos={logoMap}
          onBack={() => setStep("describe")}
          onContinue={() => setStep("prompts")}
        />
      ) : null}
      {project && current === "prompts" ? (
        <PromptBoard
          projectId={project._id}
          notes={project.notes}
          extraTopics={project.customTopics ?? []}
          heading="Which questions should Keyword Ninja watch?"
          lede={`These are the questions buyers ask AI assistants when looking for something like ${project.name}. Edit, add or remove any.`}
          footer={
            <div className="studio-nav">
              <button type="button" className="back-link" onClick={() => setStep("market")}>
                <BackIcon /> Back
              </button>
              <button type="button" className="jam-next" onClick={() => setStep("check")}>
                Continue
              </button>
            </div>
          }
        />
      ) : null}
      {project && current === "check" ? (
        <CheckStep
          projectId={project._id}
          brand={{ name: project.name, domain: project.domain, logoUrl: companyLogo }}
          competitors={project.competitors.map((item) => ({
            name: item.name,
            domain: item.domain,
            logoUrl: logoMap[cleanDomain(item.domain)] ?? null,
          }))}
          onBack={() => setStep("prompts")}
          onContinue={() => {
            void openPaywall({ projectId: project._id });
            setStep("paywall");
          }}
        />
      ) : null}
      {project && current === "paywall" ? (
        <PaywallStep
          onBack={() => setStep("check")}
          onContinue={() => {
            void markReady({ projectId: project._id });
            router.push("/dashboard");
          }}
        />
      ) : null}
    </Studio>
  );
}

const checksStarted = new Set<string>();

function CheckStep({
  projectId,
  brand,
  competitors,
  onBack,
  onContinue,
}: {
  projectId: Id<"projects">;
  brand: { name: string; domain: string; logoUrl?: string | null };
  competitors: { name: string; domain: string; logoUrl?: string | null }[];
  onBack: () => void;
  onContinue: () => void;
}) {
  const latest = useQuery(api.checkData.latest, { projectId });
  const run = useAction(api.check.runQuickCheck);
  const add = useMutation(api.projects.addCompetitor);
  const [error, setError] = useState("");

  useEffect(() => {
    const key = String(projectId);
    if (latest !== null || checksStarted.has(key)) return;
    checksStarted.add(key);
    void run({ projectId }).catch((caught) => {
      checksStarted.delete(key);
      setError(errorText(caught));
    });
  }, [latest, projectId, run]);

  const you = latest?.rows.find((row) => row.role === "customer");
  const missing = latest?.status === "done" && (you?.rate ?? 0) === 0;
  const listed = latest?.rows.filter((row) => row.role !== "other" && row.rate > 0) ?? [];
  const loading = latest === undefined || latest === null || latest.status === "running";
  const unnamed = (latest?.rows ?? [])
    .filter((row) => {
      if (row.role === "customer" && brand.logoUrl) return false;
      const match = competitors.find((item) => item.name.toLowerCase() === row.name.toLowerCase());
      return !match?.logoUrl;
    })
    .map((row) => row.name);
  const namedLogos = useNamedLogos(unnamed);
  const logoFor = (name: string, role: string) => {
    if (role === "customer" && brand.logoUrl) return brand.logoUrl;
    const match = competitors.find((item) => item.name.toLowerCase() === name.toLowerCase());
    return match?.logoUrl || namedLogos[brandNameKey(name)] || null;
  };

  return (
    <>
      <h1>
        {missing
          ? "Your competitors are showing up in AI answers. You are not yet."
          : "Here is who shows up in AI answers."}
      </h1>
      <p className="studio-copy">
        From a quick check of {latest?.promptCount ?? 10} of your prompts
        {latest?.providers.length ? ` on ${latest.providers.join(", ")}` : ""}.
      </p>
      {loading ? <CheckLoading /> : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      {latest?.status === "error" && latest.error ? <p className="prompt-error">{latest.error}</p> : null}
      {latest?.status === "error" ? (
        <button
          type="button"
          className="jam-next"
          onClick={() => {
            checksStarted.delete(String(projectId));
            setError("");
            checksStarted.add(String(projectId));
            void run({ projectId }).catch((caught) => {
              checksStarted.delete(String(projectId));
              setError(errorText(caught));
            });
          }}
        >
          Try again
        </button>
      ) : null}
      {latest?.status === "done" ? (
        <table className="rank-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Brand</th>
              <th>Mentioned in</th>
            </tr>
          </thead>
          <tbody>
            {latest.rows.map((row) => {
              const onList = competitors.some((item) => item.name.toLowerCase() === row.name.toLowerCase());
              const rank =
                row.role === "other" || row.rate === 0
                  ? "–"
                  : listed.findIndex((item) => item.name === row.name) + 1;
              return (
                <tr key={row.name} data-you={row.role === "customer" ? "true" : "false"}>
                  <td>{rank}</td>
                  <td>
                    <div className="rank-brand">
                      <BrandMark name={row.name} logoUrl={logoFor(row.name, row.role)} />
                      <span>{row.name}</span>
                      {row.role === "customer" ? <span className="rank-note">You</span> : null}
                      {row.role === "other" && !onList ? <span className="rank-note">Not on your list</span> : null}
                      {row.role === "other" && !onList ? (
                        <button
                          type="button"
                          className="rank-add"
                          onClick={() => void add({ projectId, name: row.name })}
                        >
                          Add
                        </button>
                      ) : null}
                    </div>
                  </td>
                  <td>{row.rate}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      {latest?.status === "done" ? <p className="hint">Based on the answers returned for this check.</p> : null}
      <AliasEditor projectId={projectId} />
      <div className="studio-nav">
        <button type="button" className="back-link" onClick={onBack}>
          <BackIcon /> Back
        </button>
        <button type="button" className="jam-next" onClick={onContinue} disabled={loading}>
          Continue
        </button>
      </div>
    </>
  );
}

function CheckLoading() {
  return (
    <div className="check-loading" aria-live="polite">
      <div className="check-status">
        <span className="check-spin" />
        Checking the questions. This usually takes a minute.
      </div>
      {Array.from({ length: 6 }, (_, index) => (
        <div className="check-skel" key={index}>
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

function PaywallStep({ onBack, onContinue }: { onBack: () => void; onContinue: () => void }) {
  return (
    <>
      <h1>Plans</h1>
      <div className="paywall-empty" />
      <div className="studio-nav">
        <button type="button" className="back-link" onClick={onBack}>
          <BackIcon /> Back
        </button>
        <button type="button" className="jam-next" onClick={onContinue}>
          Continue
        </button>
      </div>
    </>
  );
}

function AliasEditor({ projectId }: { projectId: Id<"projects"> }) {
  const aliases = useQuery(api.checkData.listAliases, { projectId });
  const save = useMutation(api.checkData.saveAlias);
  const remove = useMutation(api.checkData.removeAlias);
  const [open, setOpen] = useState(false);
  const [canonical, setCanonical] = useState("");
  const [alias, setAlias] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="alias-box">
      <button type="button" className="text-link" onClick={() => setOpen((value) => !value)}>
        Name spellings
      </button>
      {open ? (
        <>
          <p className="hint">Map another spelling, abbreviation, or product name to the same company.</p>
          <form
            className="alias-form"
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              void save({ projectId, canonical, alias })
                .then(() => setAlias(""))
                .catch((caught) => setError(errorText(caught)));
            }}
          >
            <input
              className="jam-input"
              value={canonical}
              placeholder="Company"
              onChange={(event) => setCanonical(event.target.value)}
            />
            <input
              className="jam-input"
              value={alias}
              placeholder="Also called"
              onChange={(event) => setAlias(event.target.value)}
            />
            <button className="jam-next" type="submit">
              Save
            </button>
          </form>
          {error ? <p className="prompt-error">{error}</p> : null}
          <ul className="alias-list">
            {(aliases ?? []).map((row) => (
              <li key={row.id}>
                <span>
                  {row.alias} → {row.canonical}
                </span>
                <button type="button" className="text-link" onClick={() => void remove({ projectId, aliasId: row.id })}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

function WebsiteCapture({ onStart }: { onStart: (origin: string, domain: string) => void }) {
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        try {
          const site = siteOrigin(website);
          onStart(site.origin, site.domain);
        } catch (caught) {
          setError(errorText(caught));
        }
      }}
    >
      <h1>What site should Keyword Ninja track?</h1>
      <label className="field-label" htmlFor="site">
        Website
      </label>
      <input id="site" className="jam-input" value={website} onChange={(event) => setWebsite(event.target.value)} />
      {error ? <p className="prompt-error">{error}</p> : null}
      <button className="jam-next block" type="submit">
        Continue
      </button>
    </form>
  );
}

function ReferralStep({ projectId, onContinue }: { projectId: Id<"projects">; onContinue: () => void }) {
  const save = useMutation(api.projects.saveReferral);
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function finish(value?: string) {
    setBusy(true);
    setError("");
    try {
      await save({ projectId, source: value });
      onContinue();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Where did you hear about Keyword Ninja?</h1>
      <p className="studio-copy">One quick question before we set up your dashboard.</p>
      <div className="hear-grid">
        {sources.map((item) => (
          <button
            key={item}
            type="button"
            className="hear-option"
            data-on={source === item ? "true" : "false"}
            onClick={() => setSource(item)}
          >
            <SourceMark name={item} />
            {item}
          </button>
        ))}
      </div>
      {error ? <p className="prompt-error">{error}</p> : null}
      <div className="studio-nav">
        <Link href="/" className="back-link">
          <BackIcon /> Back
        </Link>
        <div className="nav-actions">
          <button type="button" className="skip-link" disabled={busy} onClick={() => void finish()}>
            Skip
          </button>
          <button type="button" className="jam-next" disabled={!source || busy} onClick={() => void finish(source)}>
            Continue
          </button>
        </div>
      </div>
    </>
  );
}

function DescribeStep({
  projectId,
  onBack,
  onContinue,
}: {
  projectId: Id<"projects">;
  onBack: () => void;
  onContinue: () => void;
}) {
  const project = useQuery(api.projects.get, { projectId });
  const save = useMutation(api.projects.saveDescribe);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!project) return <p className="studio-copy">Loading the company profile…</p>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await save({
        projectId,
        name: String(data.get("name") ?? ""),
        description: String(data.get("description") ?? ""),
        features: project?.features ?? [],
        valueProposition: project?.valueProposition ?? "",
        industry: project?.industry ?? "",
        keywords: project?.keywords ?? [],
        locale: project?.locale || "United States, English",
      });
      onContinue();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>How should Keyword Ninja describe you?</h1>
      <p className="studio-copy">Edit anything that is off. This is how Keyword Ninja will talk about your company.</p>
      <label className="field-label" htmlFor="name">
        Company name
      </label>
      <input id="name" className="jam-input" name="name" defaultValue={project.name} />
      <label className="field-label" htmlFor="description">
        What your company does
      </label>
      <textarea id="description" className="jam-area" name="description" defaultValue={project.description} rows={5} />
      <p className="hint">
        Keyword Ninja uses this to describe you to AI answers and to choose the prompts it tracks.
      </p>
      {error ? <p className="prompt-error">{error}</p> : null}
      <div className="studio-nav">
        <button type="button" className="back-link" onClick={onBack}>
          <BackIcon /> Back
        </button>
        <button className="jam-next" type="submit" disabled={busy}>
          {busy ? "Saving…" : "Continue"}
        </button>
      </div>
    </form>
  );
}

function MarketStep({
  projectId,
  logos,
  onBack,
  onContinue,
}: {
  projectId: Id<"projects">;
  logos: Record<string, string | null>;
  onBack: () => void;
  onContinue: () => void;
}) {
  const project = useQuery(api.projects.get, { projectId });
  const save = useMutation(api.projects.saveMarket);
  const generate = useAction(api.generate.writePrompts);
  const prompts = useQuery(api.prompts.list, { projectId });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [competitors, setCompetitors] = useState(project?.competitors ?? []);
  const [audiences, setAudiences] = useState(project?.audiences ?? []);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!project || ready) return;
    setCompetitors(project.competitors.length ? project.competitors.slice(0, 8) : [{ name: "", domain: "" }]);
    setAudiences(project.audiences.length ? project.audiences.slice(0, 5) : [{ title: "", description: "" }]);
    setReady(true);
  }, [project, ready]);

  if (!project || !ready) return <p className="studio-copy">Loading competitors and audiences…</p>;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await save({ projectId, competitors, audiences });
      if ((prompts?.length ?? 0) === 0) await generate({ projectId });
      onContinue();
    } catch (caught) {
      setError(errorText(caught));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>Who buys from you, and who do you compete with?</h1>
      <p className="studio-copy">Keyword Ninja uses these to write prompts and rank you against the right brands.</p>
      <div className="section-head">
        <h2>Competitors</h2>
        <span>{competitors.filter((item) => item.name.trim()).length}</span>
      </div>
      {competitors.map((item, index) => (
        <div className="competitor-row" key={`competitor-${index}`}>
          <input
            className="jam-input"
            aria-label="Competitor name"
            value={item.name}
            onChange={(event) =>
              setCompetitors((rows) => rows.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))
            }
          />
          <label className="domain-field">
            <Mark domain={item.domain} name={item.name} logos={logos} />
            <input
              aria-label="Competitor domain"
              value={item.domain}
              placeholder="domain.com"
              onChange={(event) =>
                setCompetitors((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, domain: event.target.value } : row)),
                )
              }
            />
          </label>
          <button
            type="button"
            className="trash"
            aria-label="Remove competitor"
            onClick={() => setCompetitors((rows) => rows.filter((_, i) => i !== index))}
          >
            <TrashGlyph />
          </button>
        </div>
      ))}
      {competitors.length < 8 ? (
        <button
          type="button"
          className="text-link"
          style={{ marginTop: 10 }}
          onClick={() => setCompetitors((rows) => [...rows, { name: "", domain: "" }])}
        >
          Add competitor
        </button>
      ) : null}
      <div className="section-head">
        <h2>Audiences</h2>
        <span>{audiences.filter((item) => item.title.trim()).length}/5</span>
      </div>
      {audiences.map((item, index) => (
        <div className="audience" key={`audience-${index}`}>
          <div className="audience-box">
            <input
              className="audience-title"
              aria-label="Audience"
              value={item.title}
              onChange={(event) =>
                setAudiences((rows) => rows.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)))
              }
            />
            <textarea
              className="audience-copy"
              aria-label="What they need"
              rows={2}
              value={item.description}
              onChange={(event) =>
                setAudiences((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, description: event.target.value } : row)),
                )
              }
            />
          </div>
          <button
            type="button"
            className="trash"
            aria-label="Remove audience"
            style={{ position: "absolute", top: 0, right: 0 }}
            onClick={() => setAudiences((rows) => rows.filter((_, i) => i !== index))}
          >
            <TrashGlyph />
          </button>
        </div>
      ))}
      {audiences.length < 5 ? (
        <button
          type="button"
          className="text-link"
          style={{ marginTop: 12 }}
          onClick={() => setAudiences((rows) => [...rows, { title: "", description: "" }])}
        >
          Add audience
        </button>
      ) : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      {busy ? <p className="hint">Saving the market, then writing questions…</p> : null}
      <div className="studio-nav">
        <button type="button" className="back-link" onClick={onBack}>
          <BackIcon /> Back
        </button>
        <button className="jam-next" type="submit" disabled={busy}>
          {busy ? "Writing questions…" : "Continue"}
        </button>
      </div>
    </form>
  );
}

function TrashGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 4.5h10M6.5 4.5V3.2h3V4.5M4.5 4.5l.5 8.2h6l.5-8.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SourceMark({ name }: { name: string }) {
  const common = { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": true as const };
  if (name === "ChatGPT") {
    return (
      <svg {...common} fill="none">
        <path d="M8 2.2 9.2 6.8 13.8 8 9.2 9.2 8 13.8 6.8 9.2 2.2 8 6.8 6.8 8 2.2Z" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (name === "Claude") {
    return (
      <svg {...common} fill="none">
        <path d="M8 1.8v12.4M3.2 4.4l9.6 7.2M12.8 4.4 3.2 11.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "Gemini") {
    return (
      <svg {...common} fill="none">
        <path d="M8 2c1.2 2.6 2.4 3.8 5 5-2.6 1.2-3.8 2.4-5 5-1.2-2.6-2.4-3.8-5-5 2.6-1.2 3.8-2.4 5-5Z" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  if (name === "Perplexity") {
    return (
      <svg {...common} fill="none">
        <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M8 2v2.2M8 11.8V14M2 8h2.2M11.8 8H14M3.8 3.8l1.6 1.6M10.6 10.6l1.6 1.6M12.2 3.8l-1.6 1.6M5.4 10.6l-1.6 1.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "Google search") {
    return (
      <svg {...common}>
        <text x="2" y="12" fontSize="11" fontFamily="Arial, sans-serif" fill="currentColor">G</text>
      </svg>
    );
  }
  if (name === "LinkedIn") {
    return (
      <svg {...common}>
        <text x="1" y="12" fontSize="10" fontFamily="Arial, sans-serif" fill="currentColor">in</text>
      </svg>
    );
  }
  if (name === "X") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M3 3.4 6.7 8.2 3.2 12.6h1.5l2.6-3.1 2.3 3.1H13L9.1 7.5 12.4 3.4h-1.5L8.5 6.3 6.4 3.4H3Z" />
      </svg>
    );
  }
  if (name === "Reddit") {
    return (
      <svg {...common} fill="none">
        <circle cx="8" cy="8.4" r="4.2" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="6.6" cy="8" r="0.6" fill="currentColor" />
        <circle cx="9.4" cy="8" r="0.6" fill="currentColor" />
        <path d="M6.6 10.1c.4.4.9.6 1.4.6s1-.2 1.4-.6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "A friend or colleague") {
    return (
      <svg {...common} fill="none">
        <circle cx="8" cy="5.2" r="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M4.2 12.2c.6-2 2-3 3.8-3s3.2 1 3.8 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "Newsletter or podcast") {
    return (
      <svg {...common} fill="none">
        <rect x="2.5" y="3.5" width="11" height="8" stroke="currentColor" strokeWidth="1.2" />
        <path d="m2.8 4 5.2 4 5.2-4" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="none">
      <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M8 5.2v3.2M8 10.4v.4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function Mark({
  domain,
  name,
  logos,
}: {
  domain: string;
  name: string;
  logos: Record<string, string | null>;
}) {
  const clean = cleanDomain(domain);
  const logo = clean ? logos[clean] : null;
  if (logo) return <img src={logo} alt="" width={16} height={16} style={{ borderRadius: 3 }} />;
  if (!clean) return null;
  return (
    <span className="mark" style={{ width: 16, height: 16, fontSize: 9 }}>
      {(name || clean).slice(0, 1).toUpperCase()}
    </span>
  );
}

export function PromptLibrary() {
  const projects = useQuery(api.projects.listMine);
  const router = useRouter();
  const [picked, setPicked] = useState<Id<"projects"> | null>(null);
  const project = projects?.find((item) => item._id === picked) ?? projects?.[0] ?? null;
  const logoMap = useBrandLogos([project?.domain]);

  if (projects === undefined) {
    return (
      <Studio step={4} preview={<ProductPreview name="Keyword Ninja" variant="topics" />}>
        <p className="studio-copy">Loading questions…</p>
      </Studio>
    );
  }
  if (!project) {
    return (
      <Studio step={4} preview={<ProductPreview name="Keyword Ninja" variant="overview" />}>
        <h1>No project yet</h1>
        <p className="studio-copy">Start with a website and we will draft the questions.</p>
        <button type="button" className="jam-next" style={{ marginTop: 20 }} onClick={() => router.push("/")}>
          Add a website
        </button>
      </Studio>
    );
  }

  return (
    <Studio
      step={4}
      preview={
        <ProductPreview
          name={project.name}
          domain={project.domain}
          logoUrl={logoMap[project.domain] || project.logoUrl}
          variant="topics"
          topics={project.customTopics ?? []}
        />
      }
    >
      {projects.length > 1 ? (
        <label className="measure">
          Project
          <select value={project._id} onChange={(event) => setPicked(event.target.value as Id<"projects">)}>
            {projects.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name || item.domain}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <PromptBoard
        projectId={project._id}
        notes={project.notes}
        extraTopics={project.customTopics ?? []}
        heading={`Questions for ${project.name}`}
        lede={project.domain}
      />
    </Studio>
  );
}
