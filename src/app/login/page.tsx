"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { useSignInWithGoogle, useOauth } from "@convex-dev/auth/methods/google/react";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/arc/button/button";

export default function LoginPage() {
  if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
    return (
      <main className="flow">
        <p className="flow-note">Convex is not connected yet. Add NEXT_PUBLIC_CONVEX_URL, then restart the app.</p>
      </main>
    );
  }
  return (
    <main className="flow">
      <header className="home-bar">
        <Link href="/" className="wordmark">
          <span>AI</span>
          AI Keywords
        </Link>
      </header>
      <Suspense fallback={<p className="flow-note">Loading sign-in…</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/onboard";
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signIn } = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isLoading && isAuthenticated) window.location.replace(destination);
  }, [destination, isAuthenticated, isLoading]);

  return (
    <div className="flow-body narrow">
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
      <Button
        loading={busy}
        size="lg"
        style={{ background: "#2f6fed", color: "white", borderColor: "#2f6fed" }}
        onClick={() => {
          setBusy(true);
          setError("");
          void signIn({ redirectTo: `${window.location.origin}${destination}` }).catch((caught: unknown) => {
            setBusy(false);
            setError(caught instanceof Error ? caught.message : "Google sign-in did not start.");
          });
        }}
      >
        Continue with Google
      </Button>
    </div>
  );
}
