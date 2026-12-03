"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { SiteFrame } from "@/components/landing/frame";
import { siteOrigin } from "@/lib/pending-site";
import "./home.css";

const QUESTIONS = [
  {
    q: "Does Reddit Ninja post or message anyone?",
    a: "No. A lookup can draft a reply and store it on your account. You copy it. Nothing is submitted to Reddit for you.",
  },
  {
    q: "What gets read when I paste a domain?",
    a: "Public pages on that site, brand information for the domain, and public Reddit posts and comments. Sign-in uses Google for your name, email, and profile picture. We do not ask Google for your contacts, files, or mailbox.",
  },
  {
    q: "What comes back from a lookup?",
    a: "The subreddits, posts, and comments where the product fits, and a draft reply when you ask for one. The draft is written from that thread, the product description in your settings, your reply rules, and the public rules and recent posts of the subreddit.",
  },
  {
    q: "Do the charts include every mention on Reddit?",
    a: "No. Audience map and mention trend use the posts a public search returned. Best time and the score bar use this month’s top posts in that community. The label on each result says what the sample is.",
  },
  {
    q: "Can the shadowban check prove an account is banned?",
    a: "It can show a public profile, a suspension, or a name with no public profile. A hidden account and a name nobody has used look the same from the outside.",
  },
  {
    q: "How do I delete my account?",
    a: "Email vaibhavrichmishra@gmail.com from the address on the account and ask for it to be deleted.",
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
          <p className="land-note">
            You still write the post. Nothing is submitted for you.{" "}
            <Link href="/tools">Or open a free tool.</Link>
          </p>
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

      <section className="land-gets">
        <article>
          <h2>The room</h2>
          <p>Subreddits named on the posts that matched.</p>
        </article>
        <article>
          <h2>The thread</h2>
          <p>The post or comment, with a link back.</p>
        </article>
        <article>
          <h2>The draft</h2>
          <p>A reply stored on your account. You edit it, then post it.</p>
        </article>
      </section>

      <section className="land-faq">
        <h2>Questions</h2>
        {QUESTIONS.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </SiteFrame>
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
