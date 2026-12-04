"use client";

import Link from "next/link";
import { useEffect } from "react";
import { NinjaMark } from "@/components/ninja-mark";

function signedOut(error: Error) {
  return /sign in to continue/i.test(error.message);
}

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!signedOut(error)) return;
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [error]);

  if (signedOut(error)) return null;

  return (
    <main className="miss">
      <div className="miss-card">
        <Link href="/" className="miss-mark">
          <NinjaMark />
          Reddit Ninja
        </Link>
        <p className="miss-kicker">Error</p>
        <h1>This page failed to load.</h1>
        <p>Reload it, or go back home.</p>
        <div className="miss-actions">
          <button type="button" onClick={() => reset()}>Reload</button>
          <Link href="/">Home</Link>
        </div>
      </div>
    </main>
  );
}
