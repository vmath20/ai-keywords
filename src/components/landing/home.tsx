"use client";

import Link from "next/link";
import { useConvexAuth } from "convex/react";
import "./home.css";

export function Landing() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const href = isAuthenticated ? "/keywords" : "/login?next=%2Fkeywords";
  return (
    <main className="land">
      <header className="land-bar">
        <span>Keyword Ninja</span>
        <Link href={href}>{isLoading ? "Sign in" : isAuthenticated ? "Find pages" : "Sign in"}</Link>
      </header>
      <section className="land-hero">
        <p>Google search</p>
        <h1>The pages to change so a site ranks higher.</h1>
        <p className="land-copy">
          Paste a domain. You get three pages to edit, the query each one should win, the page already ahead of it, and the sections that page has which yours does not.
        </p>
        <Link className="land-go" href={href}>
          {isAuthenticated ? "Find pages" : "Sign in with Google"}
        </Link>
      </section>
      <section className="land-sample" aria-label="Sample of a page to edit">
        <p className="land-sample-label">Sample</p>
        <div>
          <span>Edit</span>
          <strong>example.com/pricing</strong>
        </div>
        <div>
          <span>Win</span>
          <strong>ai image generator</strong>
        </div>
        <div>
          <span>Beat</span>
          <strong>canva.com</strong>
        </div>
        <div>
          <span>Add</span>
          <strong>How it works</strong>
        </div>
      </section>
    </main>
  );
}
