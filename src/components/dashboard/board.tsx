"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useAction, useMutation, useQuery, useConvexAuth } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { BrandMark } from "@/components/studio/chrome";
import { brandNameKey, cleanDomain, useBrandLogos, useNamedLogos } from "@/components/onboard/use-logos";
import { loadKeywordVolumes } from "@/app/dashboard/volumes";
import "./dashboard.css";

const aiTabs = ["Overview", "Prompts", "Competitors", "Answers", "Sources", "Pages", "Accuracy"];
const searchTabs = ["Overview", "Keywords", "Pages"];

export function Dashboard() {
  const { isAuthenticated } = useConvexAuth();
  const projects = useQuery(api.projects.listMine, isAuthenticated ? {} : "skip");
  const me = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const project = projects?.[0] ?? null;
  const [mode, setMode] = useState<"ai" | "search">("ai");
  const [tab, setTab] = useState("Overview");
  const [range, setRange] = useState<"30" | "7" | "all">("30");
  const [provider, setProvider] = useState("");
  const [category, setCategory] = useState("");
  const [since, setSince] = useState<number | undefined>(undefined);
  const [openTopic, setOpenTopic] = useState("");
  const [notice, setNotice] = useState("");
  const [volumeNote, setVolumeNote] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const pulled = useRef(false);
  const rerun = useAction(api.check.runQuickCheck);
  const begin = useAction(api.gsc.begin);
  const pull = useAction(api.gsc.pull);
  const saveKeywords = useMutation(api.gsc.saveKeywords);

  useEffect(() => {
    const days = range === "7" ? 7 : 30;
    setSince(range === "all" ? undefined : Date.now() - days * 24 * 60 * 60 * 1000);
  }, [range]);

  useEffect(() => {
    const flag = new URLSearchParams(window.location.search).get("gsc");
    if (flag === "connected") setNotice("Google Search Console is connected.");
    if (flag === "error") setNotice("Google Search Console did not connect. Try again.");
    if (flag === "missing") setNotice("That Google account has no Search Console property for this site.");
  }, []);

  const board = useQuery(
    api.checkData.overview,
    project ? { projectId: project._id, from: since, provider: provider || undefined, category: category || undefined } : "skip",
  );
  const gsc = useQuery(api.gsc.status, project ? { projectId: project._id } : "skip");
  const queries = useQuery(api.gsc.rows, project && mode === "search" ? { projectId: project._id, kind: "query" } : "skip");
  const pages = useQuery(api.gsc.rows, project && mode === "search" && tab === "Pages" ? { projectId: project._id, kind: "page" } : "skip");
  const storedKeywords = useQuery(api.gsc.keywordStats, project ? { projectId: project._id } : "skip");
  const names = [...(board?.chart.map((item) => item.name) ?? []), ...(board?.topics.flatMap((item) => item.brands) ?? [])];
  const logoMap = useBrandLogos([project?.domain, ...(project?.competitors.map((item) => item.domain) ?? [])]);
  const named = useNamedLogos(names);
  const companyLogo = (project && logoMap[project.domain]) || project?.logoUrl || null;
  const tabs = mode === "search" ? searchTabs : aiTabs;

  useEffect(() => {
    setNow(Date.now());
  }, [board?.scannedAt]);

  useEffect(() => {
    if (!project || !gsc?.connected || pulled.current) return;
    pulled.current = true;
    void pull({ projectId: project._id }).catch(() => setNotice("Search Console data did not refresh."));
  }, [gsc?.connected, project, pull]);

  function logoFor(name: string) {
    if (project && name.toLowerCase() === project.name.toLowerCase()) return companyLogo;
    const competitor = project?.competitors.find((item) => item.name.toLowerCase() === name.toLowerCase());
    if (competitor) {
      const cached = logoMap[cleanDomain(competitor.domain)];
      if (cached) return cached;
    }
    return named[brandNameKey(name)] ?? null;
  }

  async function loadVolumes() {
    if (!project) return;
    setVolumeNote("Loading search volume…");
    const phrases = [...new Set([...(project.keywords ?? []), ...((board?.topics ?? []).map((item) => item.name))])];
    const rows = await loadKeywordVolumes(phrases);
    await saveKeywords({
      projectId: project._id,
      rows: rows.map((row) => ({
        keyword: row.keyword,
        volume: row.volume ?? undefined,
        difficulty: row.difficulty ?? undefined,
      })),
    });
    setVolumeNote(rows.some((row) => row.volume !== null) ? "" : "Volume is unavailable until DataForSEO answers.");
  }

  const maxRate = Math.max(...(board?.chart.map((item) => item.rate) ?? [1]), 1);
  const scanned = board?.scannedAt && now ? timeAgo(board.scannedAt, now) : "…";

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-brand">
          <BrandMark name={project?.name || "Keyword Ninja"} logoUrl={companyLogo} />
          <strong>{project?.name || "Keyword Ninja"}</strong>
        </div>
        <nav>
          <span><NavIcon name="pulse" /> Pulse</span>
          <span data-on="true"><NavIcon name="analytics" /> Analytics</span>
          <span><NavIcon name="actions" /> Actions</span>
          <span><NavIcon name="search" /> Search</span>
        </nav>
        <div className="dash-user">
          {me?.image ? <img src={me.image} alt="" /> : <BrandMark name={me?.name || "You"} />}
          <span>{me?.name || "You"}</span>
        </div>
      </aside>
      <main className="dash-main">
        <p className="dash-crumb">{project?.name || "Project"} / Analytics</p>
        {notice ? <p className="dash-notice">{notice}</p> : null}
        <header className="dash-head">
          <div className="dash-id">
            <BrandMark name={project?.name} logoUrl={companyLogo} />
            <div>
              <strong>{project?.name || "Your company"}</strong>
              <small>{project?.domain}</small>
            </div>
          </div>
          <div className="dash-actions">
            <span className="dash-meta">Updated {scanned}</span>
            <button type="button" onClick={() => window.location.reload()}>Refresh</button>
            <button type="button" disabled={!project} onClick={() => project && void rerun({ projectId: project._id })}>
              Rerun scan
            </button>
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
            <button type="button" data-on={mode === "search" ? "true" : "false"} onClick={() => { setMode("search"); setTab("Overview"); }}>
              Search
            </button>
            <button type="button" data-on={mode === "ai" ? "true" : "false"} onClick={() => { setMode("ai"); setTab("Overview"); }}>
              AI
            </button>
          </div>
        </div>

        {mode === "ai" && tab === "Overview" && board ? (
          <>
            <div className="dash-filters">
              <select value={range} onChange={(event) => setRange(event.target.value as "30" | "7" | "all")}>
                <option value="30">Last 30 days</option>
                <option value="7">Last 7 days</option>
                <option value="all">All time</option>
              </select>
              <span className="dash-quiet">Comparable prior period unavailable</span>
              <select value={provider} onChange={(event) => setProvider(event.target.value)}>
                <option value="">All providers</option>
                {board.providers.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
              </select>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="">All segments</option>
                {board.segments.map((item) => (
                  <option key={item.name} value={item.name}>{item.name}</option>
                ))}
              </select>
            </div>
            <h2>Visibility score</h2>
            <p className="dash-copy">
              How often {project?.name || "you"} appears in AI answers across {board.providers.length} providers
            </p>
            <div className="dash-grid">
              <section className="dash-card">
                <div className="dash-metrics">
                  <article>
                    <small>Visibility score</small>
                    <strong>{board.you.mentionRate.toFixed(1)}%</strong>
                  </article>
                  <article>
                    <small>Citation share</small>
                    <strong>{board.you.citationShare.toFixed(1)}%</strong>
                  </article>
                  <article>
                    <small>Avg position</small>
                    <strong>{board.you.averagePosition ?? "—"}</strong>
                  </article>
                </div>
                <p className="dash-foot">
                  {board.answerCount} answers · {board.providers.length} providers · {range === "all" ? "All time" : range === "7" ? "Last 7 days" : "Last 30 days"}
                </p>
                <div className="bars">
                  {board.chart.map((item) => (
                    <div className="bar" key={item.name}>
                      <b>{item.rate.toFixed(1)}%</b>
                      <span style={{ height: `${Math.max(4, (item.rate / maxRate) * 140)}px` }} />
                      <BrandMark name={item.name} logoUrl={logoFor(item.name)} />
                    </div>
                  ))}
                </div>
                <p className="dash-foot">A comparable trend is not available for this selection.</p>
              </section>
              <section className="dash-card">
                <h3>Visibility leaderboard</h3>
                <ol className="board-list">
                  {board.chart.map((item, index) => (
                    <li key={item.name}>
                      <span>{index + 1}</span>
                      <BrandMark name={item.name} logoUrl={logoFor(item.name)} />
                      <em>{item.name}</em>
                      {item.role === "customer" ? <small>you</small> : null}
                      <strong>{item.rate.toFixed(1)}%</strong>
                    </li>
                  ))}
                </ol>
                <p className="dash-foot">
                  {project?.name} named in {board.youNamed} of {board.promptCount} eligible answers
                </p>
              </section>
            </div>
            <h2>Topics</h2>
            <p className="dash-copy">
              {project?.name} ranks in the brands named for each topic. Sparse rows mean few answers named anybody.
            </p>
            <table className="sheet">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>{project?.name}</th>
                  <th>#1</th><th>#2</th><th>#3</th><th>#4</th><th>#5</th><th>#6</th>
                </tr>
              </thead>
              <tbody>
                {board.topics.map((topic) => (
                  <tr key={topic.name}>
                    <td>{topic.name}</td>
                    <td>{topic.youPlace ?? "—"}</td>
                    {Array.from({ length: 6 }, (_, index) => {
                      const name = topic.brands[index];
                      return (
                        <td key={index}>
                          {name ? <BrandMark name={name} logoUrl={logoFor(name)} /> : "—"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="dash-foot">{board.promptCount} tracked prompts · {board.answerCount} answers analyzed</p>
            <h2>Provider breakdown</h2>
            <p className="dash-copy">Where {project?.name} is winning and losing, by answer engine</p>
            <table className="sheet">
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Visibility</th>
                  <th>Citation share</th>
                  <th>Avg position</th>
                  <th>Answers</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {board.providers.map((item) => (
                  <tr key={item.name}>
                    <td>{item.name}</td>
                    <td>{item.visibility.toFixed(1)}%</td>
                    <td>{item.citationShare.toFixed(1)}%</td>
                    <td>{item.averagePosition ?? "—"}</td>
                    <td>{item.answers}</td>
                    <td>{item.active ? "Active" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}

        {mode === "search" && tab === "Overview" ? (
          <>
            <h2>Search performance</h2>
            <p className="dash-copy">Your clicks from Google over time, from Search Console.</p>
            {gsc?.connected ? (
              <p className="dash-copy">Connected to {gsc.siteUrl}.</p>
            ) : (
              <p className="dash-connect">
                Connect Google Search Console to see the clicks, searches and pages that bring people to your site.
                <button
                  type="button"
                  disabled={!project}
                  onClick={() => project && void begin({ projectId: project._id }).then((url) => { window.location.href = url; })}
                >
                  Connect Search Console
                </button>
              </p>
            )}
            <div className="dash-line">
              <h2>Topics</h2>
              <button type="button" onClick={() => void loadVolumes()}>Load search volume</button>
            </div>
            <p className="dash-copy">Who ranks on Google for the searches behind each prompt topic. {volumeNote}</p>
            <table className="sheet">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Searches</th>
                  <th>#1</th>
                  <th>#2</th>
                  <th>#3</th>
                </tr>
              </thead>
              <tbody>
                {(board?.topics ?? []).map((topic) => {
                  const stat = storedKeywords?.find((item) => item.keyword.toLowerCase() === topic.name.toLowerCase());
                  const open = openTopic === topic.name;
                  return (
                    <Fragment key={topic.name}>
                      <tr onClick={() => setOpenTopic(open ? "" : topic.name)}>
                        <td>{open ? "▾" : "▸"} {topic.name}</td>
                        <td>{stat?.volume == null ? "—" : `${stat.volume.toLocaleString()} / mo`}</td>
                        <td>—</td>
                        <td>—</td>
                        <td>—</td>
                      </tr>
                      {open ? (
                        <tr key={`${topic.name}-open`}>
                          <td colSpan={5}>
                            <table className="sheet inner">
                              <thead>
                                <tr>
                                  <th>Keyword</th>
                                  <th>Volume</th>
                                  <th>KD</th>
                                  <th>You</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td>{topic.name}</td>
                                  <td>{stat?.volume == null ? "—" : stat.volume.toLocaleString()}</td>
                                  <td>{stat?.difficulty ?? "—"}</td>
                                  <td>{rankFor(queries ?? [], topic.name)}</td>
                                </tr>
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </>
        ) : null}

        {mode === "search" && tab === "Keywords" ? (
          <>
            <div className="dash-line">
              <h2>Keywords</h2>
              <button type="button" onClick={() => void loadVolumes()}>Load search volume</button>
            </div>
            <p className="dash-copy">The searches relevant to you, from your prompts and what your product does. {volumeNote}</p>
            <table className="sheet">
              <thead>
                <tr>
                  <th>Keyword</th>
                  <th>Volume</th>
                  <th>KD</th>
                  <th>You rank</th>
                </tr>
              </thead>
              <tbody>
                {(storedKeywords?.length ? storedKeywords : (project?.keywords ?? []).map((keyword) => ({ keyword, volume: null, difficulty: null }))).map((item) => (
                  <tr key={item.keyword}>
                    <td>{item.keyword}</td>
                    <td>{item.volume == null ? "—" : item.volume.toLocaleString()}</td>
                    <td>{item.difficulty ?? "—"}</td>
                    <td>{rankFor(queries ?? [], item.keyword)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}

        {mode === "search" && tab === "Pages" ? (
          <>
            <h2>Pages</h2>
            <p className="dash-copy">Pages from Google Search Console.</p>
            {gsc?.connected ? (
              <table className="sheet">
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>Clicks</th>
                    <th>Impressions</th>
                    <th>Position</th>
                  </tr>
                </thead>
                <tbody>
                  {(pages ?? []).map((item) => (
                    <tr key={item.label}>
                      <td>{item.label}</td>
                      <td>{item.clicks}</td>
                      <td>{item.impressions}</td>
                      <td>{item.position}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="dash-connect">Connect Search Console to list the pages Google is sending people to.</p>
            )}
          </>
        ) : null}

        {mode === "ai" && tab !== "Overview" ? (
          <p className="dash-copy">This view uses the same saved answers. Open Overview for the score, topics, and provider table.</p>
        ) : null}
        {!board && mode === "ai" ? <p className="dash-copy">Loading the saved answers…</p> : null}
      </main>
    </div>
  );
}

function rankFor(rows: { label: string; position: number }[], keyword: string) {
  const hit = rows.find((item) => item.label.toLowerCase() === keyword.toLowerCase());
  return hit ? hit.position : "—";
}

function timeAgo(stamp: number, now: number) {
  const minutes = Math.max(1, Math.round((now - stamp) / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function NavIcon({ name }: { name: "pulse" | "analytics" | "actions" | "search" }) {
  if (name === "analytics") {
    return (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M2 12.5 6 7.5l2.5 2.5L14 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "actions") {
    return (
      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M3 13V8M8 13V3M13 13V6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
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
      <path d="M2 8h2.2l1.6-3.2L9 11.2 10.6 8H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
