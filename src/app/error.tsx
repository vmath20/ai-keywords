"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="legal-screen">
      <h1>This page failed to load</h1>
      <p>Reload it, or go back home.</p>
      <p>
        <button type="button" onClick={() => reset()}>Reload</button>
        {" · "}
        <Link href="/">Home</Link>
      </p>
    </main>
  );
}
