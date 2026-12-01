"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { NinjaMark } from "@/components/ninja-mark";
import { siteOrigin } from "@/lib/pending-site";
import "./home.css";

export function Landing() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const href = isAuthenticated ? "/reddit" : "/login?next=%2Freddit";
  return (
    <main className="land">
      <header className="land-bar">
        <span className="land-word"><NinjaMark /> Reddit Ninja</span>
        <Link href={href}>{isAuthenticated ? "Threads" : "Sign in"}</Link>
      </header>
      <section className="land-hero">
        <p>Reddit</p>
        <h1>Find your users where they're already asking.</h1>
        <p className="land-copy">
          Paste a domain. You get the subreddits they use, the posts and comments where the product fits, and a reply you can paste.
        </p>
        <DomainForm authenticated={isAuthenticated} loading={isLoading} />
      </section>
      <section className="land-sample" aria-label="What you get">
        <p className="land-sample-label">What you get</p>
        <div>
          <span>Communities</span>
          <strong>The subreddits they already use</strong>
        </div>
        <div>
          <span>Threads</span>
          <strong>Posts and comments that fit</strong>
        </div>
        <div>
          <span>Reply</span>
          <strong>A draft you paste yourself</strong>
        </div>
      </section>
    </main>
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
    if (loading) {
      window.location.assign(target);
      return;
    }
    if (authenticated) {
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
