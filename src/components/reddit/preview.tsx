"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FileText, LayoutDashboard, Map as MapIcon, Search, Settings, type LucideIcon } from "lucide-react";
import { NinjaMark } from "@/components/ninja-mark";

const NAV: { id: Panel; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "context", label: "Context", icon: FileText },
  { id: "search", label: "Search", icon: Search },
  { id: "map", label: "Map", icon: MapIcon },
  { id: "settings", label: "Settings", icon: Settings },
];

type Panel = "dashboard" | "context" | "search" | "map" | "settings";

const THREADS = [
  { room: "productivity", title: "What do you use when a streak app starts to feel like a chore?" },
  { room: "getdisciplined", title: "I keep the habit for a week and then drop it. What actually stuck?" },
];

export function PreviewStudio() {
  const [panel, setPanel] = useState<Panel>("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="reddit" data-collapsed={collapsed ? "true" : "false"} data-side-ready="true">
      <aside className="reddit-side">
        <div>
          <Link href="/" className="reddit-logo">
            <NinjaMark />
            <span>Reddit Ninja</span>
          </Link>
          <div className="reddit-work">
            <div className="reddit-work-button reddit-work-static" title="habitkit.com">
              <span className="reddit-work-mark">H</span>
              <span className="reddit-work-copy">
                <strong>habitkit.com</strong>
                <small>Example</small>
              </span>
            </div>
          </div>
          <nav className="reddit-nav" aria-label="Preview">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={panel === item.id ? "page" : undefined}
                  onClick={() => setPanel(item.id)}
                >
                  <Icon className="reddit-glyph" size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <button
          type="button"
          className="reddit-split"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? (
            <ChevronRight className="reddit-glyph" size={14} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <ChevronLeft className="reddit-glyph" size={14} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </aside>
      <div className="reddit-main">
        <p className="reddit-preview-note">
          Preview of the habitkit.com example. <Link href="/login?next=%2Freddit">Sign in</Link> to look up your own site.
        </p>
        {panel === "dashboard" ? <DashboardPreview /> : null}
        {panel === "context" ? <ContextPreview /> : null}
        {panel === "search" ? <SearchPreview /> : null}
        {panel === "map" ? <MapPreview /> : null}
        {panel === "settings" ? <SettingsPreview /> : null}
      </div>
    </div>
  );
}

function DashboardPreview() {
  return (
    <section className="reddit-panel reddit-dash">
      <h1>Dashboard</h1>
      <p className="reddit-kicker">habitkit.com</p>
      <div className="reddit-places">
        <span>Communities</span>
        {THREADS.map((thread) => (
          <a key={thread.room} href={`https://www.reddit.com/r/${thread.room}`}>
            r/{thread.room}
          </a>
        ))}
      </div>
      <h2>Posts</h2>
      <div className="reddit-cards">
        {THREADS.map((thread) => (
          <article key={thread.room} className="reddit-card" data-kind="post">
            <em>r/{thread.room}</em>
            <strong>{thread.title}</strong>
            <p>Example thread from the homepage. Open the subreddit to read it there.</p>
          </article>
        ))}
        <article className="reddit-card" data-kind="comment">
          <em>Draft you can copy</em>
          <strong>A reply for the second thread</strong>
          <p>The drop-off was the reminder, not the habit. I stopped counting days and kept one line for what I did today.</p>
        </article>
      </div>
    </section>
  );
}

function ContextPreview() {
  return (
    <section className="reddit-panel">
      <div className="reddit-context-brand">
        <span className="reddit-work-mark">H</span>
        <div>
          <h1>Context</h1>
          <p className="reddit-kicker">habitkit.com</p>
        </div>
      </div>
      <dl className="reddit-settings">
        <div>
          <dt>Product</dt>
          <dd>
            <input readOnly value="habitkit.com" />
            <textarea className="reddit-field-summary" rows={5} readOnly value="Example of a lookup for habitkit.com. The threads are the ones on the homepage." />
            <textarea className="reddit-field-features" rows={7} readOnly value={"What do you use when a streak app starts to feel like a chore?\nI keep the habit for a week and then drop it. What actually stuck?"} />
          </dd>
        </div>
        <div>
          <dt>Reply rules</dt>
          <dd>
            <textarea className="reddit-field-rules" rows={4} readOnly value="The drop-off was the reminder, not the habit. I stopped counting days and kept one line for what I did today." />
          </dd>
        </div>
        <div>
          <dt>Keywords</dt>
          <dd>
            <ul className="reddit-words">
              <li>habit</li>
              <li>streak</li>
            </ul>
          </dd>
        </div>
      </dl>
    </section>
  );
}

function SearchPreview() {
  return (
    <section className="reddit-panel">
      <h1>Search</h1>
      <form className="reddit-search" onSubmit={(event) => event.preventDefault()}>
        <label className="reddit-field">
          <span>Prompt</span>
          <input readOnly value="people asking for a simpler way to track habits" />
        </label>
        <button type="button" disabled>
          Search
        </button>
      </form>
      <ul className="reddit-runs">
        {THREADS.map((thread) => (
          <li key={thread.room}>
            <a href={`https://www.reddit.com/r/${thread.room}`}>
              <strong>r/{thread.room}</strong>
              <span>{thread.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MapPreview() {
  return (
    <section className="reddit-panel">
      <h1>Where it’s asked</h1>
      <p className="reddit-map-lead">Each row is a phrase. Each column is a community from the example.</p>
      <div className="reddit-map">
        <table>
          <caption>Example phrases beside the communities on the homepage</caption>
          <thead>
            <tr>
              <th scope="col">Phrase</th>
              <th scope="col">r/productivity</th>
              <th scope="col">r/getdisciplined</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">habit tracker</th>
              <td>{THREADS[0].title}</td>
              <td>—</td>
            </tr>
            <tr>
              <th scope="row">streak</th>
              <td>—</td>
              <td>{THREADS[1].title}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SettingsPreview() {
  return (
    <section className="reddit-panel">
      <h1>Settings</h1>
      <dl className="reddit-settings">
        <div>
          <dt>Name</dt>
          <dd>Example</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>you@example.com</dd>
        </div>
        <div>
          <dt>Spent</dt>
          <dd>
            —
            <span className="reddit-spent">This preview is not an account.</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}
