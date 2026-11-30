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
        <Link href={href}>{isLoading ? "Sign in" : isAuthenticated ? "Open keywords" : "Sign in"}</Link>
      </header>
      <section className="land-hero">
        <p>Google search data</p>
        <h1>The keywords a website already ranks for.</h1>
        <p className="land-copy">
          Sign in, paste a domain, and read search volume, cost per click, and intent for the queries it shows up on.
        </p>
        <Link className="land-go" href={href}>
          {isAuthenticated ? "Look up a domain" : "Sign in with Google"}
        </Link>
      </section>
      <section className="land-sample" aria-label="Sample of the metrics">
        <p className="land-sample-label">Sample row</p>
        <div>
          <span>Volume</span>
          <strong>823K</strong>
        </div>
        <div>
          <span>CPC</span>
          <strong>$0.75</strong>
        </div>
        <div>
          <span>Type</span>
          <strong>Informational</strong>
        </div>
        <div>
          <span>Position</span>
          <strong>1</strong>
        </div>
      </section>
    </main>
  );
}
