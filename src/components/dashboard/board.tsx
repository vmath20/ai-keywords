"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useAction, useMutation, useQuery, useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../../convex/_generated/api";
import { BrandMark } from "@/components/studio/chrome";
import { brandNameKey, cleanDomain, useBrandLogos, useNamedLogos } from "@/components/onboard/use-logos";
import { loadKeywordVolumes } from "@/app/dashboard/volumes";
import { Menu } from "./menu";
import { AnswersView } from "./answers-view";
import { PagesView } from "./pages-view";
import { SourcesView } from "./sources-view";
import { PromptsView } from "./prompts-view";
import { AccuracyView } from "./accuracy-view";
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
  const [pageNote, setPageNote] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [platforms, setPlatforms] = useState<{ id: string; label: string; available: boolean; note: string }[]>([]);
  const [scanEvery, setScanEvery] = useState<"day" | "week" | "month">("week");
  const [scanProviders, setScanProviders] = useState<string[]>([]);
  const [now, setNow] = useState<number | null>(null);
  const pulled = useRef(false);
  const discovered = useRef(false);
  const { signOut } = useAuthActions();
  const rerun = useAction(api.scan.start);
  const pull = useAction(api.gsc.pull);
  const linkConsole = useAction(api.composio.link);
  const syncConsole = useAction(api.composio.sync);
  const saveComposio = useMutation(api.gsc.saveComposioSnapshot);
  const saveKeywords = useMutation(api.gsc.saveKeywords);
  const discoverPages = useAction(api.pages.discover);
  const saveScan = useMutation(api.projects.saveScan);
  const loadPlatforms = useAction(api.scan.platforms);

  useEffect(() => {
    const days = range === "7" ? 7 : 30;
    setSince(range === "all" ? undefined : Date.now() - days * 24 * 60 * 60 * 1000);
  }, [range]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get("gsc");
    if (flag === "connected") setNotice("Google Search Console is connected.");
    if (flag === "error" || params.get("status") === "failed") setNotice("Google Search Console did not connect. Try again.");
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
  const library = useQuery(
    api.checkData.library,
    project ? { projectId: project._id, from: since, provider: provider || undefined, category: category || undefined } : "skip",
  );
  const sitePages = useQuery(api.pagesData.list, project && mode === "ai" && tab === "Pages" ? { projectId: project._id } : "skip");
  const promptRows = useQuery(api.prompts.list, project && mode === "ai" && tab === "Prompts" ? { projectId: project._id } : "skip");
  const scanProgress = useQuery(api.scanData.progress, project ? { projectId: project._id } : "skip");
  const names = [...(board?.chart.map((item) => item.name) ?? []), ...(board?.topics.flatMap((item) => item.brands) ?? [])];
  const logoMap = useBrandLogos([project?.domain, ...(project?.competitors.map((item) => item.domain) ?? [])]);
  const named = useNamedLogos(names);
  const companyLogo = (project && logoMap[project.domain]) || project?.logoUrl || null;
  const tabs = mode === "search" ? searchTabs : aiTabs;

  useEffect(() => {
    setNow(Date.now());
  }, [board?.scannedAt]);

  useEffect(() => {
    if (!project) return;
    if (project.scanEvery) setScanEvery(project.scanEvery);
    if (project.scanProviders?.length) setScanProviders(project.scanProviders);
  }, [project]);

  useEffect(() => {
    if (!settingsOpen || platforms.length) return;
    void loadPlatforms({}).then((rows) => {
      setPlatforms(rows);
      setScanProviders((current) => current.length ? current : rows.filter((item) => item.available && item.note !== "DataForSEO").map((item) => item.id));
    }).catch(() => setNotice("Platform settings did not load."));
  }, [loadPlatforms, platforms.length, settingsOpen]);

  useEffect(() => {
    if (!project || pulled.current) return;
    const params = new URLSearchParams(window.location.search);
    const returning = params.get("gsc") === "composio" && params.get("status") !== "failed";
    if (!returning && !gsc?.connected) return;
    pulled.current = true;
    if (returning || gsc?.provider === "composio") {
      void syncConsole({ projectId: project._id }).then(async (result) => {
        if ("error" in result) {
          setNotice(result.error);
          return;
        }
        await saveComposio({
          projectId: project._id,
          siteUrl: result.siteUrl,
          sites: result.sites,
          connectedAccountId: result.connectedAccountId,
          queries: result.queries,
          pages: result.pages,
        });
        setNotice(`Search Console is reading ${result.siteUrl}.`);
      }).catch(() => setNotice("Search Console data did not refresh."));
      return;
    }
    void pull({ projectId: project._id }).catch(() => setNotice("Search Console data did not refresh."));
  }, [gsc?.connected, gsc?.provider, project, pull, saveComposio, syncConsole]);

  useEffect(() => {
    if (!project || mode !== "ai" || tab !== "Pages" || discovered.current) return;
    discovered.current = true;
    setPageNote("Reading the sitemap…");
    void discoverPages({ projectId: project._id })
      .then((result) => setPageNote(result.found === "sitemap" ? "" : result.found === "crawl" ? "" : ""))
      .catch(() => setPageNote("The site pages could not be read. Cited pages still show below."));
  }, [discoverPages, mode, project, tab]);

  function logoFor(name: string) {
    if (project && name.toLowerCase() === project.name.toLowerCase()) return companyLogo;
    const competitor = project?.competitors.find((item) => item.name.toLowerCase() === name.toLowerCase());
    if (competitor) {
      const cached = logoMap[cleanDomain(competitor.domain)];
      if (cached) return cached;
    }
    return named[brandNameKey(name)] ?? null;
  }

  async function connectConsole() {
    if (!project) return;
    try {
      const result = await linkConsole({ projectId: project._id });
      if ("error" in result) setNotice(result.error);
      else window.location.href = result.url;
    } catch {
      setNotice("Search Console did not open. Check that COMPOSIO_API_KEY is set on Convex.");
    }
  }

  async function chooseSite(siteUrl: string) {
    if (!project) return;
    let result: Awaited<ReturnType<typeof syncConsole>>;
    try {
      result = await syncConsole({ projectId: project._id, siteUrl });
    } catch {
      setNotice("Search Console data did not refresh.");
      return;
    }
    if ("error" in result) {
      setNotice(result.error);
      return;
    }
    await saveComposio({
      projectId: project._id,
      siteUrl: result.siteUrl,
      sites: result.sites,
      connectedAccountId: result.connectedAccountId,
      queries: result.queries,
      pages: result.pages,
    });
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
            <span className="dash-meta">Updated {now ? "just now" : "…"}</span>
            <span className="dash-meta">Last scan {scanned}</span>
            <button type="button" onClick={() => window.location.reload()}><RefreshIcon /> Refresh</button>
            <button
              type="button"
              disabled={!project || scanProgress?.running}
              onClick={() => {
                if (!project) return;
                void rerun({ projectId: project._id }).then((result) => {
                  if ("error" in result) setNotice(result.error);
                  else setNotice(`Scanning ${result.total} prompt checks on ${result.providers.join(", ")}.`);
                }).catch(() => setNotice("The scan did not start."));
              }}
            >
              {scanProgress?.running ? `Scanning ${scanProgress.done} of ${scanProgress.total}` : "Rerun scan"}
            </button>
            <div className="menu end">
              <button type="button" onClick={() => setSettingsOpen((open) => !open)}>Settings</button>
              {settingsOpen ? (
                <div className="menu-panel settings-panel">
                  <p className="dash-copy">Scan tracked prompts</p>
                  <Menu
                    value={scanEvery}
                    options={[
                      { value: "day", label: "Every day" },
                      { value: "week", label: "Every week" },
                      { value: "month", label: "Every month" },
                    ]}
                    onChange={(value) => setScanEvery(value as "day" | "week" | "month")}
                  />
                  {platforms.map((item) => (
                    <label key={item.id}>
                      <input
                        type="checkbox"
                        disabled={!item.available}
                        checked={scanProviders.includes(item.id)}
                        onChange={(event) => {
                          setScanProviders((current) =>
                            event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id),
                          );
                        }}
                      />
                      <span>{item.label}{item.available ? "" : " · needs a key"}</span>
                    </label>
                  ))}
                  <button
                    type="button"
                    disabled={!project}
                    onClick={() => {
                      if (!project) return;
                      void saveScan({ projectId: project._id, every: scanEvery, providers: scanProviders })
                        .then(() => setNotice("Scan settings saved."))
                        .catch((caught) => setNotice(caught instanceof Error ? caught.message : "Settings did not save."));
                    }}
                  >
                    Save schedule
                  </button>
                  <button type="button" onClick={() => void signOut()}>Sign out</button>
                </div>
              ) : null}
            </div>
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
            <button type="button" className="mode-button" data-on={mode === "search" ? "true" : "false"} onClick={() => { setMode("search"); setTab("Overview"); }}>
              <GoogleMark /> Search
            </button>
            <button type="button" className="mode-button" data-on={mode === "ai" ? "true" : "false"} onClick={() => { setMode("ai"); setTab("Overview"); }}>
              <Spark /> AI
            </button>
          </div>
        </div>

        {mode === "ai" && tab === "Overview" && board ? (
          <>
            <FilterBar
              range={range}
              provider={provider}
              category={category}
              providers={board.providers}
              segments={board.segments}
              onRange={setRange}
              onProvider={setProvider}
              onCategory={setCategory}
            />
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
              <div className="dash-filters">
                <p className="dash-copy">Connected to {gsc.siteUrl}.</p>
                {(gsc.sites ?? []).length > 1 ? (
                  <Menu
                    value={gsc.siteUrl ?? ""}
                    options={(gsc.sites ?? []).map((site) => ({ value: site, label: site }))}
                    onChange={(site) => void chooseSite(site)}
                    wide
                  />
                ) : null}
              </div>
            ) : (
              <p className="dash-connect">
                Connect Google Search Console to see the clicks, searches and pages that bring people to your site.
                <button type="button" disabled={!project} onClick={() => void connectConsole()}>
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

        {mode === "ai" && tab !== "Overview" && board ? (
          <FilterBar
            range={range}
            provider={provider}
            category={category}
            providers={board.providers}
            segments={board.segments}
            onRange={setRange}
            onProvider={setProvider}
            onCategory={setCategory}
          />
        ) : null}
        {mode === "ai" && tab === "Answers" && library ? (
          <AnswersView
            rows={library.answers}
            provider={provider}
            category={category}
            providers={board?.providers ?? []}
            segments={board?.segments ?? []}
            onProvider={setProvider}
            onCategory={setCategory}
          />
        ) : null}
        {mode === "ai" && tab === "Sources" && library ? <SourcesView rows={library.answers} domain={project?.domain ?? ""} /> : null}
        {mode === "ai" && tab === "Pages" && library ? (
          <>
            {pageNote ? <p className="dash-copy">{pageNote}</p> : null}
            <PagesView
              domain={project?.domain ?? ""}
              pages={sitePages ?? []}
              answers={library.answers}
              connected={Boolean(gsc?.connected)}
              onConnect={() => void connectConsole()}
            />
          </>
        ) : null}
        {mode === "ai" && tab === "Prompts" && project && promptRows ? (
          <PromptsView
            projectId={project._id}
            prompts={promptRows}
            topics={project.customTopics ?? []}
            every={project.scanEvery ?? ""}
            providerLabels={(project.scanProviders ?? ["chatgpt", "perplexity", "claude", "gemini"]).map(platformLabel)}
          />
        ) : null}
        {mode === "ai" && tab === "Accuracy" && library ? (
          <AccuracyView rows={library.answers} domain={project?.domain ?? ""} />
        ) : null}
        {mode === "ai" && tab === "Competitors" ? (
          <p className="dash-copy">Competitor share of voice is the visibility chart on Overview. It updates after each scan.</p>
        ) : null}
        {!board && mode === "ai" ? <p className="dash-copy">Loading the saved answers…</p> : null}
      </main>
    </div>
  );
}

function platformLabel(id: string) {
  const labels: Record<string, string> = {
    chatgpt: "ChatGPT",
    perplexity: "Perplexity",
    claude: "Claude",
    gemini: "Gemini",
    google_overview: "Google AI Overviews",
    google_ai_mode: "Google AI Mode",
    copilot: "Copilot Search (Bing)",
  };
  return labels[id] ?? id;
}

function FilterBar({
  range,
  provider,
  category,
  providers,
  segments,
  onRange,
  onProvider,
  onCategory,
}: {
  range: "30" | "7" | "all";
  provider: string;
  category: string;
  providers: { name: string }[];
  segments: { name: string; count: number }[];
  onRange: (value: "30" | "7" | "all") => void;
  onProvider: (value: string) => void;
  onCategory: (value: string) => void;
}) {
  return (
    <div className="dash-filters">
      <Menu
        value={range}
        options={[
          { value: "30", label: "Last 30 days" },
          { value: "7", label: "Last 7 days" },
          { value: "all", label: "All time" },
        ]}
        onChange={(value) => onRange(value as "30" | "7" | "all")}
      />
      <span className="dash-quiet">Comparable prior period unavailable</span>
      <Menu
        value={provider}
        options={[{ value: "", label: "All providers" }, ...providers.map((item) => ({ value: item.name, label: item.name }))]}
        onChange={onProvider}
      />
      <Menu
        wide
        value={category}
        options={[{ value: "", label: "All segments" }, ...segments.map((item) => ({ value: item.name, label: item.name, count: item.count }))]}
        onChange={onCategory}
      />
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

function RefreshIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M13.5 8A5.5 5.5 0 1 1 8 2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 1.2 10.4 3.4 8 5.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function GoogleMark() {
  return (
    <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z" />
      <path fill="#34A853" d="M9 18c2.4 0 4.5-.8 6-2.2l-2.9-2.2c-.8.6-1.9.9-3.1.9-2.4 0-4.4-1.6-5.1-3.8H.9v2.3A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.9 10.7A5.4 5.4 0 0 1 3.6 9c0-.6.1-1.2.3-1.7V5H.9A9 9 0 0 0 0 9c0 1.4.3 2.8.9 4l3-2.3Z" />
      <path fill="#EA4335" d="M9 3.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 .9 5l3 2.3C4.6 5.2 6.6 3.6 9 3.6Z" />
    </svg>
  );
}

function Spark() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.2 9.3 6.2 14.2 7.5 9.3 8.8 8 13.8 6.7 8.8 1.8 7.5 6.7 6.2Z" fill="currentColor" />
    </svg>
  );
}

function NavIcon({ name }: { name: "pulse" | "analytics" | "actions" }) {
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
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2 8h2.2l1.6-3.2L9 11.2 10.6 8H14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
