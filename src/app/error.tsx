"use client";

import Link from "next/link";
import { useEffect } from "react";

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
