"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { NinjaMark } from "@/components/ninja-mark";
import { toolCatalog } from "@/lib/tools/catalog";
import "./home.css";

const PRODUCT = [
  { href: "/reddit", label: "Find threads", detail: "Paste a domain and read the matches." },
  { href: "/reddit/keywords", label: "Keywords", detail: "Check a phrase against new posts." },
  { href: "/reddit/subreddits", label: "Subreddits", detail: "The communities from a lookup." },
  { href: "/reddit/board", label: "Map", detail: "Phrases beside the rooms they showed up in." },
  { href: "/reddit/history", label: "History", detail: "Lookups you have already run." },
];

export function SiteFrame({
  children,
  current,
}: {
  children: ReactNode;
  current?: "tools" | "glossary" | "blog";
}) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const enter = isAuthenticated ? "/reddit" : "/login?next=%2Freddit";
  const [open, setOpen] = useState<"tools" | null>(null);
  const [menu, setMenu] = useState(false);
  const barRef = useRef<HTMLElement>(null);

  function go(path: string) {
    if (isLoading || isAuthenticated) return path;
    return `/login?next=${encodeURIComponent(path)}`;
  }

  useEffect(() => {
    if (!open && !menu) return;
    function close(event: PointerEvent) {
      if (!barRef.current?.contains(event.target as Node)) {
        setOpen(null);
        setMenu(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(null);
        setMenu(false);
      }
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, menu]);

  return (
    <main className="land land-page">
      <header className="land-bar" ref={barRef}>
        <Link href="/" className="land-home">
          <NinjaMark /> Reddit Ninja
        </Link>
        <button
          type="button"
          className="land-burger"
          aria-expanded={menu}
          onClick={() => {
            setOpen(null);
            setMenu((value) => !value);
          }}
        >
          Menu
        </button>
        <nav className="land-nav" data-open={menu}>
          <div className="land-drop">
            <button
              type="button"
              aria-expanded={open === "tools"}
              aria-current={current === "tools" ? "page" : undefined}
              onClick={() => setOpen((value) => (value === "tools" ? null : "tools"))}
            >
              Tools
            </button>
            {open === "tools" ? (
              <div className="land-pop" role="menu">
                <Link href="/tools" role="menuitem" onClick={() => { setOpen(null); setMenu(false); }}>
                  <strong>All tools</strong>
                  <span>Nine tools, each on its own page.</span>
                </Link>
                {toolCatalog.map((tool) => (
                  <Link key={tool.slug} href={`/tools/${tool.slug}`} role="menuitem" onClick={() => { setOpen(null); setMenu(false); }}>
                    <strong>{tool.name}</strong>
                    <span>{tool.detail}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          <Link href="/glossary" aria-current={current === "glossary" ? "page" : undefined} onClick={() => setMenu(false)}>
            Glossary
          </Link>
          <Link href="/blog" aria-current={current === "blog" ? "page" : undefined} onClick={() => setMenu(false)}>
            Blog
          </Link>
          {isAuthenticated ? (
            <Link href="/reddit" className="land-dash" onClick={() => setMenu(false)}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href={enter} className="land-signin" onClick={() => setMenu(false)}>
                Sign in
              </Link>
              <Link href={enter} className="land-start" onClick={() => setMenu(false)}>
                Get started
              </Link>
            </>
          )}
        </nav>
      </header>
      {children}
      <footer className="land-foot">
        <div className="land-foot-cols">
          <div>
            <p>Product</p>
            {PRODUCT.map((item) => (
              <Link key={item.href} href={go(item.href)}>{item.label}</Link>
            ))}
          </div>
          <div>
            <p>Read</p>
            <Link href="/tools">All tools</Link>
            <Link href="/glossary">Glossary</Link>
            <Link href="/blog">Blog</Link>
          </div>
          <div>
            <p>Site</p>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
        <div className="land-foot-bar">
          <p>© 2026 Koyal Labs, LLC</p>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <p className="land-foot-mark">Reddit Ninja</p>
      </footer>
    </main>
  );
}
