"use client";

import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { NinjaMark } from "@/components/ninja-mark";

const LINKS = [
  { href: "/tools/shadowban", label: "Shadowban" },
  { href: "/tools/can-i-post", label: "Can I post" },
  { href: "/tools/best-time", label: "Best time" },
  { href: "/tools/related", label: "Related" },
  { href: "/tools/comments", label: "Comments" },
];

export function ToolShell({ current, children }: { current: string; children: React.ReactNode }) {
  const { isAuthenticated } = useConvexAuth();
  const account = isAuthenticated ? "/reddit" : `/login?next=${encodeURIComponent(current)}`;
  return (
    <div className="reddit">
      <header className="reddit-bar">
        <div className="reddit-brand">
          <Link href="/" className="reddit-mark">
            <NinjaMark />
            Reddit Ninja
          </Link>
          <nav className="reddit-nav">
            <Link href="/tools" aria-current={current === "/tools" ? "page" : undefined}>Tools</Link>
            {LINKS.map((item) => (
              <Link key={item.href} href={item.href} aria-current={current === item.href ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <Link href={account} className="tool-account">{isAuthenticated ? "Dashboard" : "Sign in"}</Link>
      </header>
      {children}
    </div>
  );
}
