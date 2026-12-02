"use client";

import { FormEvent, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { runAudienceMap, runCompare, runMentionTrend, runScoreSpread } from "@/app/tools/actions";
import type { AudienceMap, CompareResult, MentionTrend, ScoreSpread } from "@/lib/tools/reddit";

const tip = {
  contentStyle: { background: "#fffdf8", border: "1px solid #1c1917", borderRadius: 8, fontSize: 13 },
};

export function AudienceTool() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AudienceMap | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runAudienceMap(query));
    } catch {
      setResult({ query, bars: [], sampled: 0, error: "The search failed." });
    } finally {
      setBusy(false);
    }
  }

  const rows = result?.bars.map((bar) => ({ name: `r/${bar.name}`, posts: bar.posts, score: bar.score, url: bar.url })) ?? [];

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Marketing</p>
      <h1>Audience map</h1>
      <p className="tool-lead">Type a product or a problem. The bars are the communities in a public search from the past year, counted by how many of those posts landed there.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Product or problem</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="habit tracker" required />
        </label>
        <button type="submit" disabled={busy || query.trim().length < 2}>{busy ? "Searching…" : "Map it"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-verdict">{result.bars[0] ? `Most of this sample is in r/${result.bars[0].name}.` : "No community came back in this sample."}</p>
          <p className="tool-meta">Based on {result.sampled} posts from a public search this year, not every mention on Reddit.</p>
          <div className="tool-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" margin={{ left: 8, right: 12, top: 8, bottom: 8 }}>
                <CartesianGrid horizontal={false} stroke="#efe8db" />
                <XAxis type="number" allowDecimals={false} tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={{ stroke: "#1c1917" }} tickLine={false} />
                <YAxis type="category" dataKey="name" width={128} tick={{ fill: "#1c1917", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} />
                <Bar dataKey="posts" name="Posts" fill="#3b6bff" radius={[0, 6, 6, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ul className="reddit-runs">
            {result.bars.map((bar) => (
              <li key={bar.name}>
                <a href={bar.url}>
                  <strong>r/{bar.name}</strong>
                  <span>{bar.posts} post{bar.posts === 1 ? "" : "s"} · {formatCount(bar.score)} upvotes in this sample</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function TrendTool() {
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MentionTrend | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runMentionTrend(query));
    } catch {
      setResult({ query, months: [], sampled: 0, peak: "", error: "The search failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Marketing</p>
      <h1>Mention trend</h1>
      <p className="tool-lead">A line of how the posts in a public search are spread across months. It shows when the conversation was loudest in that sample.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Phrase</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ai notetaker" required />
        </label>
        <button type="submit" disabled={busy || query.trim().length < 2}>{busy ? "Searching…" : "Show the trend"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-verdict">{result.peak}</p>
          <p className="tool-meta">Based on {result.sampled} dated posts from a public search this year. Months are UTC.</p>
          <div className="tool-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.months} margin={{ left: 0, right: 12, top: 12, bottom: 0 }}>
                <CartesianGrid stroke="#efe8db" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={{ stroke: "#1c1917" }} tickLine={false} />
                <YAxis allowDecimals={false} width={32} tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} />
                <Line type="monotone" dataKey="posts" name="Posts" stroke="#3b6bff" strokeWidth={3} dot={{ r: 4, fill: "#3b6bff", stroke: "#1c1917", strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function CompareTool() {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CompareResult | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runCompare(input));
    } catch {
      setResult({ subs: [], error: "The lookup failed." });
    } finally {
      setBusy(false);
    }
  }

  const rows = result?.subs.map((sub) => ({
    name: `r/${sub.name}`,
    members: sub.subscribers ?? 0,
    perDay: sub.perDay ?? 0,
  })) ?? [];

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Communities</p>
      <h1>Compare subs</h1>
      <p className="tool-lead">Two or three communities. Members and contributions a day, from this week’s public activity.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Subreddits</span>
          <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="startups, entrepreneur, SideProject" required />
        </label>
        <button type="submit" disabled={busy || input.trim().length < 3}>{busy ? "Reading…" : "Compare"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-meta">Contributions a day are this week’s public contributions, divided by seven.</p>
          <p className="tool-chart-label">Members</p>
          <div className="tool-chart tool-chart-short">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="#efe8db" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#1c1917", fontSize: 12 }} axisLine={{ stroke: "#1c1917" }} tickLine={false} />
                <YAxis tickFormatter={compact} width={48} tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} formatter={(value) => formatCount(Number(value))} />
                <Bar dataKey="members" name="Members" fill="#3b6bff" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="tool-chart-label">Contributions a day</p>
          <div className="tool-chart tool-chart-short">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <CartesianGrid stroke="#efe8db" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#1c1917", fontSize: 12 }} axisLine={{ stroke: "#1c1917" }} tickLine={false} />
                <YAxis allowDecimals={false} width={48} tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} />
                <Bar dataKey="perDay" name="Per day" fill="#1c1917" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ul className="reddit-runs">
            {result.subs.map((sub) => (
              <li key={sub.name}>
                <a href={sub.url}>
                  <strong>r/{sub.name}</strong>
                  <span>
                    {sub.subscribers !== null ? `${formatCount(sub.subscribers)} members` : "Members unavailable"}
                    {sub.weeklyActive !== null ? ` · ${formatCount(sub.weeklyActive)} active this week` : ""}
                    {sub.perDay !== null ? ` · about ${formatCount(sub.perDay)} contributions a day` : ""}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function BenchmarkTool() {
  const [subreddit, setSubreddit] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ScoreSpread | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      setResult(await runScoreSpread(subreddit));
    } catch {
      setResult({
        name: subreddit,
        subscribers: null,
        url: "",
        median: null,
        medianComments: null,
        buckets: [],
        sampled: 0,
        error: "The lookup failed.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="reddit-panel">
      <p className="reddit-kicker">Subreddit</p>
      <h1>Score bar</h1>
      <p className="tool-lead">How this month’s top posts scored. The middle of this chart is a strong post, not a typical one.</p>
      <form className="reddit-search" onSubmit={(event) => void submit(event)}>
        <label className="reddit-field">
          <span>Subreddit</span>
          <input value={subreddit} onChange={(event) => setSubreddit(event.target.value)} placeholder="startups" required />
        </label>
        <button type="submit" disabled={busy || !subreddit.trim()}>{busy ? "Reading posts…" : "Show scores"}</button>
      </form>
      {result?.error ? <p className="reddit-error">{result.error}</p> : null}
      {result && !result.error ? (
        <div className="tool-result">
          <p className="tool-verdict">
            The median of these top posts is {formatCount(result.median)} upvotes
            {result.medianComments !== null ? `, and ${formatCount(result.medianComments)} comments` : ""}.
          </p>
          <p className="tool-meta">
            <a href={result.url}>r/{result.name}</a>
            {result.subscribers !== null ? ` · ${formatCount(result.subscribers)} members` : ""}
            {` · ${result.sampled} top post${result.sampled === 1 ? "" : "s"} this month`}
          </p>
          <div className="tool-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.buckets} margin={{ left: 0, right: 8, top: 12, bottom: 0 }}>
                <CartesianGrid stroke="#efe8db" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#1c1917", fontSize: 12 }} axisLine={{ stroke: "#1c1917" }} tickLine={false} />
                <YAxis allowDecimals={false} width={32} tick={{ fill: "#6b645b", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip {...tip} />
                <Bar dataKey="posts" name="Posts" fill="#3b6bff" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function formatCount(value: number | null) {
  if (value === null) return "";
  return new Intl.NumberFormat("en").format(Math.round(value));
}

function compact(value: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}
