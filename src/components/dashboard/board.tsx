"use client";

import { useEffect, useState } from "react";
import { useAction, useQuery, useConvexAuth } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { BrandMark } from "@/components/studio/chrome";
import { brandNameKey, cleanDomain, useBrandLogos, useNamedLogos } from "@/components/onboard/use-logos";
import "./dashboard.css";

const tabs = ["Overview", "Prompts", "Competitors", "Answers", "Sources", "Pages", "Accuracy"];

export function Dashboard() {
  const { isAuthenticated } = useConvexAuth();
  const projects = useQuery(api.projects.listMine, isAuthenticated ? {} : "skip");
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const project = projects?.[0] ?? null;
  const latest = useQuery(api.checkData.latest, project ? { projectId: project._id } : "skip");
  const [range, setRange] = useState<"30" | "all">("30");
  const [provider, setProvider] = useState("");
  const [since, setSince] = useState<number | undefined>(undefined);
  const [now, setNow] = useState<number | null>(null);
  const [tab, setTab] = useState("Overview");
  const rerun = useAction(api.check.runQuickCheck);

  useEffect(() => {
    setSince(range === "30" ? Date.now() - 30 * 24 * 60 * 60 * 1000 : undefined);
  }, [range]);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const stats = useQuery(
    api.checkData.metrics,
    project ? { projectId: project._id, from: since, provider: provider || undefined } : "skip",
  );
  const domains = [project?.domain, ...(project?.competitors.map((item) => item.domain) ?? [])];
  const logoMap = useBrandLogos(domains);
  const named = useNamedLogos((latest?.rows ?? []).map((row) => row.name));
  const companyLogo = (project && logoMap[project.domain]) || project?.logoUrl || null;
  const running = latest?.status === "running" || latest === null;
  const elapsed = latest?.startedAt && now ? formatElapsed(now - latest.startedAt) : "0:00";

  function logoFor(name: string) {
    if (project && name.toLowerCase() === project.name.toLowerCase()) return companyLogo;
    const competitor = project?.competitors.find((item) => item.name.toLowerCase() === name.toLowerCase());
    if (competitor) {
      const cached = logoMap[cleanDomain(competitor.domain)];
      if (cached) return cached;
    }
    return named[brandNameKey(name)] ?? null;
  }

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-brand">
          <BrandMark name={project?.name || "Keyword Ninja"} logoUrl={companyLogo} />
          <strong>{project?.name || "Keyword Ninja"}</strong>
          <span aria-hidden="true">▾</span>
        </div>
        <nav>
          <SideLink label="Pulse" icon="pulse" />
          <SideLink label="Analytics" icon="analytics" active />
          <SideLink label="Actions" icon="actions" />
          <SideLink label="Search" icon="search" />
        </nav>
        <div className="dash-user">
          {me?.image ? <img src={me.image} alt="" /> : <BrandMark name={me?.name || "You"} />}
          <span>{me?.name || "You"}</span>
        </div>
      </aside>
      <main className="dash-main">
        <p className="dash-crumb">{project?.name || "Project"} / Analytics</p>
        <header className="dash-head">
          <div className="dash-id">
            <BrandMark name={project?.name} logoUrl={companyLogo} />
            <div>
              <strong>{project?.name || "Your company"}</strong>
              <small>{project?.domain}</small>
            </div>
          </div>
          <div className="dash-actions">
            {running ? <span className="dash-reading">Reading your site</span> : null}
            <button type="button" onClick={() => window.location.reload()}>Refresh</button>
            <button
              type="button"
              disabled={!project || running}
              onClick={() => project && void rerun({ projectId: project._id })}
            >
              Rerun scan
            </button>
            <button type="button">Settings</button>
          </div>
        </header>
        <div className="dash-tabbar">
          <div className="dash-tabs">
            {tabs.map((item) => (
              <button key={item} type="button" data-on={item === tab ? "true" : "false"} onClick={() => setTab(item)}>
                {item}
              </button>
            ))}
          </div>
          <div className="dash-actions">
            <button type="button">Search</button>
            <button type="button">AI</button>
          </div>
        </div>
        {tab === "Overview" ? (
          <>
            <div className="dash-filters">
              <select value={range} onChange={(event) => setRange(event.target.value as "30" | "all")}>
                <option value="30">Last 30 days</option>
                <option value="all">All time</option>
              </select>
              <select value={provider} onChange={(event) => setProvider(event.target.value)}>
                <option value="">All providers</option>
                {(stats?.providers ?? latest?.providers ?? []).map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
            <h2>Visibility score</h2>
            <p className="dash-copy">
              How often {project?.name || "you"} appears in AI answers
              {stats?.providers.length ? ` across ${stats.providers.length} providers` : ""}.
            </p>
            <div className="dash-grid">
              <section className="dash-metrics">
                <Metric label="Visibility score" value={statText(stats?.you.mentionRate, "%")} loading={running || !stats} />
                <Metric label="Citation share" value={statText(stats?.citationShare, "%")} loading={running || !stats} />
                <Metric label="Avg position" value={stats?.you.averagePosition == null ? "—" : String(stats.you.averagePosition)} loading={running || !stats} />
                {running ? (
                  <p className="dash-wait">
                    Reading your site.
                    <br />
                    {elapsed} elapsed · about 1 min 30 sec expected
                  </p>
                ) : null}
              </section>
              <section className="dash-board">
                <h3>Visibility leaderboard</h3>
                {running || !latest || latest.status !== "done" ? (
                  Array.from({ length: 5 }, (_, index) => <div className="dash-ghost" key={index} />)
                ) : (
                  latest.rows.slice(0, 8).map((row) => (
                    <div className="dash-rank" key={row.name}>
                      <BrandMark name={row.name} logoUrl={logoFor(row.name)} />
                      <span>{row.name}</span>
                      {row.role === "customer" ? <em>you</em> : null}
                      <strong>{row.rate}%</strong>
                    </div>
                  ))
                )}
              </section>
            </div>
          </>
        ) : (
          <p className="dash-copy">This view is empty until the next pass.</p>
        )}
      </main>
    </div>
  );
}

function Metric({ label, value, loading }: { label: string; value: string; loading: boolean }) {
  return (
    <article>
      <small>{label}</small>
      {loading ? <span className="dash-ghost short" /> : <strong>{value}</strong>}
    </article>
  );
}

function SideLink({ label, icon, active = false }: { label: string; icon: "pulse" | "analytics" | "actions" | "search"; active?: boolean }) {
  return (
    <span data-on={active ? "true" : "false"}>
      <NavIcon name={icon} />
      {label}
    </span>
  );
}

function NavIcon({ name }: { name: "pulse" | "analytics" | "actions" | "search" }) {
  if (name === "analytics") {
    return (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 12.5 6 7.5l2.5 2.5L14 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "actions") {
    return (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 1.8 9.4 6H14l-3.7 2.7L11.7 13 8 10.2 4.3 13l1.4-4.3L2 6h4.6L8 1.8Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "search") {
    return (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="4.2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10.4 10.4 14 14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 8h2.2l1.6-3.2L9 11.2 10.6 8H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function statText(value: number | undefined, suffix: string) {
  if (value === undefined) return "—";
  return `${value}${suffix}`;
}

function formatElapsed(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
