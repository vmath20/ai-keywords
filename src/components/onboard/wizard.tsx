"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAction, useMutation, useQuery, useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/arc/button/button";
import { Input } from "@/components/arc/input/input";
import { Select } from "@/components/arc/select/select";
import { Textarea } from "@/components/arc/textarea/textarea";
import { PENDING_SITE_KEY, errorText, siteOrigin } from "@/lib/pending-site";
import { PromptBoard } from "./prompt-board";

type Step = "describe" | "market" | "prompts";

const locales = [
  "United States, English",
  "United Kingdom, English",
  "Canada, English",
  "Australia, English",
  "Germany, German",
  "France, French",
  "Spain, Spanish",
  "Italy, Italian",
  "Brazil, Portuguese",
  "Japan, Japanese",
];

const steps: { id: Step; label: string }[] = [
  { id: "describe", label: "Company" },
  { id: "market", label: "Market" },
  { id: "prompts", label: "Questions" },
];

export function Wizard() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const projects = useQuery(api.projects.listMine, isAuthenticated ? {} : "skip");
  const readWebsite = useAction(api.intake.readWebsite);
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
      .finally(() => {
        setReading(false);
      });
  }, [activeDomain, attempt, projects, readWebsite]);

  const project =
    projects?.find((item) => item.domain === activeDomain) ?? projects?.[0] ?? null;

  useEffect(() => {
    if (!project || step) return;
    setStep(project.step === "ready" ? "prompts" : project.step);
  }, [project, step]);

  return (
    <>
      <header className="home-bar">
        <Link href="/" className="wordmark">
          <span>AI</span>
          AI Keywords
        </Link>
        <button type="button" className="home-link" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>
      <div className="flow-body">
        {!isAuthenticated ? (
          <p className="flow-note">
            {isLoading ? (
              "Signing you in…"
            ) : (
              <>
                Sign in to continue. <Link href="/login">Sign in</Link>
              </>
            )}
          </p>
        ) : (
        <>
        <ol className="steps">
          {steps.map((item, index) => (
            <li key={item.id} data-on={step === item.id ? "true" : "false"}>
              <span>{index + 1}</span>
              {item.label}
            </li>
          ))}
        </ol>
        {reading ? <p className="flow-note">Reading the homepage, about, pricing, and product pages…</p> : null}
        {error ? (
          <p className="prompt-error">
            {error}{" "}
            <button type="button" className="text-button" onClick={() => setAttempt((value) => value + 1)}>
              Try again
            </button>
          </p>
        ) : null}
        {projects === undefined ? <p className="flow-note">Loading your project…</p> : null}
        {projects && !project && !reading ? (
          <WebsiteCapture
            onStart={(origin, domain) => {
              sessionStorage.setItem(PENDING_SITE_KEY, origin);
              setActiveDomain(domain);
              setStep(null);
            }}
          />
        ) : null}
        {project && step === "describe" ? (
          <DescribeStep key={project._id} projectId={project._id} onContinue={() => setStep("market")} />
        ) : null}
        {project && step === "market" ? (
          <MarketStep
            key={project._id}
            projectId={project._id}
            onBack={() => setStep("describe")}
            onContinue={() => setStep("prompts")}
          />
        ) : null}
        {project && step === "prompts" ? (
          <>
            <h1>Which questions should we watch?</h1>
            <p className="lede">
              These are questions buyers ask AI assistants when they are looking for something like{" "}
              {project.name}. Edit, drop, or add any of them, and check the ones to monitor.
            </p>
            <PromptBoard projectId={project._id} notes={project.notes} />
            <div className="flow-nav">
              <Button variant="ghost" onClick={() => setStep("market")}>
                Back
              </Button>
              <Link href="/prompts" className="prompt-submit link-button">
                Save questions
              </Link>
            </div>
          </>
        ) : null}
        </>
        )}
      </div>
    </>
  );
}

function WebsiteCapture({
  onStart,
}: {
  onStart: (origin: string, domain: string) => void;
}) {
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        try {
          const site = siteOrigin(website);
          setError("");
          onStart(site.origin, site.domain);
        } catch (caught) {
          setError(errorText(caught));
        }
      }}
    >
      <h1>Which website should we read?</h1>
      <Input label="Website" value={website} onChange={(event) => setWebsite(event.target.value)} />
      {error ? <p className="prompt-error">{error}</p> : null}
      <Button type="submit">Continue</Button>
    </form>
  );
}

function lines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function DescribeStep({
  projectId,
  onContinue,
}: {
  projectId: Id<"projects">;
  onContinue: () => void;
}) {
  const project = useQuery(api.projects.get, { projectId });
  const save = useMutation(api.projects.saveDescribe);
  const [locale, setLocale] = useState(locales[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (project?.locale) setLocale(project.locale);
  }, [project?.locale]);
  if (!project) return <p className="flow-note">Loading the company profile…</p>;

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
        features: lines(String(data.get("features") ?? "")),
        valueProposition: String(data.get("value") ?? ""),
        industry: String(data.get("industry") ?? ""),
        keywords: lines(String(data.get("keywords") ?? "")),
        locale,
      });
      onContinue();
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>How should we describe you?</h1>
      <p className="lede">Edit anything that is off. This is how the product will be described when questions are written.</p>
      <Input label="Company name" name="name" defaultValue={project.name} />
      <Textarea label="What your company does" name="description" defaultValue={project.description} rows={5} />
      <Textarea
        label="Product features"
        name="features"
        description="One feature per line."
        defaultValue={project.features.join("\n")}
        rows={5}
      />
      <Textarea label="Value proposition" name="value" defaultValue={project.valueProposition} rows={3} />
      <Input label="Industry" name="industry" defaultValue={project.industry} />
      <Textarea
        label="Keywords buyers use"
        name="keywords"
        description="One phrase per line."
        defaultValue={project.keywords.join("\n")}
        rows={4}
      />
      <Select
        label="Measured in"
        value={locale}
        onValueChange={setLocale}
        options={locales.map((item) => ({ value: item, label: item }))}
      />
      {error ? <p className="prompt-error">{error}</p> : null}
      <div className="flow-nav">
        <Button type="submit" loading={busy} style={{ background: "#2f6fed", color: "white", borderColor: "#2f6fed" }}>
          Continue
        </Button>
      </div>
    </form>
  );
}

function MarketStep({
  projectId,
  onBack,
  onContinue,
}: {
  projectId: Id<"projects">;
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
    setCompetitors(project.competitors.length ? project.competitors : [{ name: "", domain: "" }]);
    setAudiences(project.audiences.length ? project.audiences : [{ title: "", description: "" }]);
    setReady(true);
  }, [project, ready]);

  if (!project || !ready) return <p className="flow-note">Loading competitors and audiences…</p>;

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
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit}>
      <h1>Who buys from you, and who do you compete with?</h1>
      <p className="lede">These names are used to write prompts and to rank you against the right brands.</p>
      <div className="repeat">
        <div className="repeat-head">
          <h2>Competitors</h2>
          <span>{competitors.filter((item) => item.name.trim()).length}/8</span>
        </div>
        {competitors.map((item, index) => (
          <div className="pair" key={`competitor-${index}`}>
            <Input
              label="Name"
              value={item.name}
              onChange={(event) =>
                setCompetitors((rows) => rows.map((row, i) => (i === index ? { ...row, name: event.target.value } : row)))
              }
            />
            <Input
              label="Domain"
              value={item.domain}
              onChange={(event) =>
                setCompetitors((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, domain: event.target.value } : row)),
                )
              }
            />
          </div>
        ))}
        {competitors.length < 8 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setCompetitors((rows) => [...rows, { name: "", domain: "" }])}
          >
            Add competitor
          </Button>
        ) : null}
      </div>
      <div className="repeat">
        <div className="repeat-head">
          <h2>Audiences</h2>
          <span>{audiences.filter((item) => item.title.trim()).length}/5</span>
        </div>
        {audiences.map((item, index) => (
          <div className="stack tight" key={`audience-${index}`}>
            <Input
              label="Audience"
              value={item.title}
              onChange={(event) =>
                setAudiences((rows) => rows.map((row, i) => (i === index ? { ...row, title: event.target.value } : row)))
              }
            />
            <Textarea
              label="What they need"
              value={item.description}
              rows={2}
              onChange={(event) =>
                setAudiences((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, description: event.target.value } : row)),
                )
              }
            />
          </div>
        ))}
        {audiences.length < 5 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setAudiences((rows) => [...rows, { title: "", description: "" }])}
          >
            Add audience
          </Button>
        ) : null}
      </div>
      {error ? <p className="prompt-error">{error}</p> : null}
      {busy ? <p className="flow-note">Saving the market, then writing questions in batches…</p> : null}
      <div className="flow-nav">
        <Button type="button" variant="ghost" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" loading={busy} style={{ background: "#2f6fed", color: "white", borderColor: "#2f6fed" }}>
          Continue
        </Button>
      </div>
    </form>
  );
}

export function PromptLibrary() {
  const projects = useQuery(api.projects.listMine);
  const router = useRouter();
  const [picked, setPicked] = useState<Id<"projects"> | null>(null);
  const project = projects?.find((item) => item._id === picked) ?? projects?.[0] ?? null;

  if (projects === undefined) return <p className="flow-note">Loading questions…</p>;
  if (!project) {
    return (
      <div className="stack">
        <h1>No project yet</h1>
        <p className="lede">Start with a website and we will draft the questions.</p>
        <Button onClick={() => router.push("/")}>Add a website</Button>
      </div>
    );
  }

  return (
    <div className="stack">
      <h1>Questions for {project.name}</h1>
      <p className="lede">{project.domain}</p>
      {projects.length > 1 ? (
        <Select
          label="Project"
          value={project._id}
          options={projects.map((item) => ({ value: item._id, label: item.name || item.domain }))}
          onValueChange={(value) => setPicked(value as Id<"projects">)}
        />
      ) : null}
      <PromptBoard projectId={project._id} notes={project.notes} />
    </div>
  );
}
