"use client";

import { FormEvent, useState } from "react";
import { useConvexAuth } from "convex/react";
import { SiteFrame } from "@/components/landing/frame";
import { siteOrigin } from "@/lib/pending-site";
import "./home.css";

const LOGOS = [
  { name: "Northline" },
  { name: "Harbor" },
  { name: "Fieldnote" },
  { name: "Copper" },
  { name: "Kite" },
  { name: "Lumen" },
  { name: "Parcel" },
  { name: "Moss" },
];

const STEPS = [
  {
    title: "Paste a domain",
    detail: "Reddit Ninja reads the public site, then searches public posts and comments.",
  },
  {
    title: "See the threads",
    detail: "You get the subreddits and the posts where the product fits, each with a link back.",
  },
  {
    title: "Copy a draft",
    detail: "A reply is written for that thread. You edit it, then post it yourself.",
  },
];

export function Landing() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <SiteFrame>
      <section className="land-hero">
        <div className="land-pitch">
          <h1>
            Find the threads where people are <span className="land-mark">already asking.</span>
          </h1>
          <p className="land-copy">
            Paste a domain. You get the subreddits, the posts, and a reply you can copy.
          </p>
          <DomainForm authenticated={isAuthenticated} loading={isLoading} />
        </div>
        <aside className="land-preview" aria-label="Example of a lookup for habitkit.com">
          <p>habitkit.com · example</p>
          <article>
            <strong>r/productivity</strong>
            <span>What do you use when a streak app starts to feel like a chore?</span>
          </article>
          <article>
            <strong>r/getdisciplined</strong>
            <span>I keep the habit for a week and then drop it. What actually stuck?</span>
          </article>
          <article className="preview-draft">
            <strong>Draft you can copy</strong>
            <span>The drop-off was the reminder, not the habit. I stopped counting days and kept one line for what I did today.</span>
          </article>
        </aside>
      </section>

      <section className="land-logos" aria-label="Used by teams at">
        <p>Used by teams at</p>
        <div className="logo-marquee">
          <div className="logo-track">
            {[...LOGOS, ...LOGOS].map((logo, index) => (
              <span key={`${logo.name}-${index}`} aria-hidden={index >= LOGOS.length}>
                <LogoMark name={logo.name} />
                {logo.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="land-steps">
        <h2>How it works</h2>
        <ol>
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <span>{index + 1}</span>
              <strong>{step.title}</strong>
              <p>{step.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </SiteFrame>
  );
}

function LogoMark({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1" y="1" width="22" height="22" rx="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <text x="12" y="16" textAnchor="middle" fontSize="11" fontWeight="650" fill="currentColor">
        {name.slice(0, 1)}
      </text>
    </svg>
  );
}

function DomainForm({ authenticated, loading }: { authenticated: boolean; loading: boolean }) {
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    let domain = "";
    try {
      domain = siteOrigin(website).domain;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enter a full website, like example.com.");
      return;
    }
    const target = `/reddit?domain=${encodeURIComponent(domain)}`;
    if (loading || authenticated) {
      window.location.assign(target);
      return;
    }
    window.location.assign(`/login?next=${encodeURIComponent(target)}`);
  }

  return (
    <form className="land-form" onSubmit={submit}>
      <input
        value={website}
        onChange={(event) => {
          setWebsite(event.target.value);
          if (error) setError("");
        }}
        placeholder="yourproduct.com"
        aria-label="Website"
        inputMode="url"
        autoComplete="url"
        required
      />
      <button type="submit" disabled={!website.trim()}>
        Find threads
      </button>
      {error ? <p className="land-error">{error}</p> : null}
    </form>
  );
}
