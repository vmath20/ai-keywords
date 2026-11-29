"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { useSignInWithGoogle, useOauth } from "@convex-dev/auth/methods/google/react";
import { api } from "../../../convex/_generated/api";

export default function LoginPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="flow">
        <p className="flow-note">Convex is not connected yet. Add NEXT_PUBLIC_CONVEX_URL, then restart the app.</p>
      </main>
    );
  }
  return (
    <main className="home">
      <div className="home-frame auth-frame">
        <header className="home-bar">
          <Link href="/" className="wordmark">
            <span>AI</span>
            AI Keywords
          </Link>
        </header>
        <Suspense fallback={<p className="flow-note">Loading sign-in…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}

function destinationPath(next: string | null) {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/onboard";
  const path = next.split("?")[0] || "/onboard";
  return path === "/login" ? "/onboard" : path;
}

function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const destination = destinationPath(next);
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn } = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!next || !next.startsWith("/") || next.startsWith("//")) return;
    if (next.includes("convexAuthCode=") || next.includes("convexAuthError=")) {
      window.location.replace(next);
    }
  }, [next]);

  useEffect(() => {
    if (next?.includes("convexAuthCode=") || next?.includes("convexAuthError=")) return;
    if (!isLoading && isAuthenticated) window.location.replace(destination);
  }, [destination, isAuthenticated, isLoading, next]);

  return (
    <section className="auth-panel">
      <h1>Sign in to save this website.</h1>
      <p className="lede">
        Google is used only to keep the company profile and the questions on your account.
      </p>
      {flowError ? (
        <p className="prompt-error">
          {flowError.error === "ACCESS_DENIED"
            ? "Google sign-in was cancelled."
            : flowError.error === "EXPIRED"
              ? "That sign-in expired. Try again."
              : "Google sign-in did not finish."}
        </p>
      ) : null}
      {error ? <p className="prompt-error">{error}</p> : null}
      <button
        type="button"
        className="google-button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setError("");
          void signIn({ redirectTo: `${window.location.origin}${destination}` }).catch((caught: unknown) => {
            setBusy(false);
            setError(caught instanceof Error ? caught.message : "Google sign-in did not start.");
          });
        }}
      >
        <GoogleMark />
        {busy ? "Opening Google…" : "Sign in with Google"}
      </button>
    </section>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.3 35.1 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.5 5.7-6.6 7.1l6.3 5.3C37.4 38.4 44 33 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}
