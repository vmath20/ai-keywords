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
      <body style={{ margin: 0, background: "#f6f3ec", color: "#1c1917", fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
          <div style={{ width: "min(440px, 100%)", padding: "28px 28px 24px", border: "1px solid #e0d8cc", borderRadius: 16, background: "#fffdf8" }}>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em" }}>This page failed to load</h1>
            <p style={{ marginTop: 10, color: "#3f3a34", fontSize: 15, lineHeight: 1.45 }}>Reload it, or go back home.</p>
            <p style={{ marginTop: 18 }}>
              <button type="button" onClick={() => reset()} style={{ height: 40, padding: "0 16px", border: "1px solid #1c1917", background: "#1c1917", color: "#fffdf8", font: "inherit", cursor: "pointer" }}>Reload</button>
              {" "}
              <a href="/" style={{ display: "inline-flex", alignItems: "center", height: 40, padding: "0 16px", border: "1px solid #1c1917", color: "#1c1917", textDecoration: "none" }}>Home</a>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
