"use client";

import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { NinjaMark } from "@/components/ninja-mark";
import "./home.css";

export function Landing() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const href = isAuthenticated ? "/reddit" : "/login?next=%2Freddit";
  return (
    <main className="land">
      <header className="land-bar">
        <span className="land-word"><NinjaMark /> Reddit Ninja</span>
        <Link href={href}>{isLoading ? "Sign in" : isAuthenticated ? "Find threads" : "Sign in"}</Link>
      </header>
      <section className="land-hero">
        <p>Reddit</p>
        <h1>The threads where a product belongs.</h1>
        <p className="land-copy">
          Paste a domain. You get who the product is for, the subreddits they use, and the posts and comments where it fits the question already being asked.
        </p>
        <Link className="land-go" href={href}>
          {isAuthenticated ? "Find threads" : "Sign in with Google"}
        </Link>
      </section>
      <section className="land-sample" aria-label="Sample of a Reddit thread">
        <p className="land-sample-label">Sample</p>
        <div>
          <span>Community</span>
          <strong>r/selfhosted</strong>
        </div>
        <div>
          <span>Post</span>
          <strong>What VM are you using?</strong>
        </div>
        <div>
          <span>Who</span>
          <strong>People running agents</strong>
        </div>
        <div>
          <span>Why</span>
          <strong>They asked for a host</strong>
        </div>
      </section>
    </main>
  );
}
