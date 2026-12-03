"use client";

import { useEffect } from "react";

function signedOut(error: Error) {
  return /sign in to continue/i.test(error.message);
}

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!signedOut(error)) return;
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [error]);

  if (signedOut(error)) return (
    <html lang="en">
      <body />
    </html>
  );

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff", color: "#171717", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}>
        <main style={{ width: "min(680px, calc(100% - 48px))", margin: "0 auto", padding: "72px 0" }}>
          <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em" }}>This page failed to load</h1>
          <p style={{ marginTop: 14, color: "#3f3f46", fontSize: 15, lineHeight: 1.55 }}>Reload it, or go back home.</p>
          <p style={{ marginTop: 14 }}>
            <button type="button" onClick={() => reset()} style={{ font: "inherit", cursor: "pointer" }}>Reload</button>
            {" · "}
            <a href="/" style={{ color: "#171717" }}>Home</a>
          </p>
        </main>
      </body>
    </html>
  );
}
