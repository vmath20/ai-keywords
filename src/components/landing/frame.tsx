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
  app,
}: {
  children: ReactNode;
  current?: "tools" | "glossary" | "blog";
  app?: boolean;
}) {
  const { isAuthenticated } = useConvexAuth();
  const enter = isAuthenticated ? "/reddit" : "/login?next=%2Freddit";
  const [menu, setMenu] = useState(false);
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menu) return;
    function close(event: PointerEvent) {
      if (!barRef.current?.contains(event.target as Node)) setMenu(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenu(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  if (app) return <main className="land land-app">{children}</main>;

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
          onClick={() => setMenu((value) => !value)}
        >
          Menu
        </button>
        <nav className="land-nav" data-open={menu}>
          <div className="land-drop">
            <Link href="/tools" aria-current={current === "tools" ? "page" : undefined} onClick={() => setMenu(false)}>
              Tools
            </Link>
            <div className="land-pop" role="menu">
              {toolCatalog.map((tool) => (
                <Link key={tool.slug} href={`/tools/${tool.slug}`} role="menuitem" onClick={() => setMenu(false)}>
                  {tool.name}
                </Link>
              ))}
            </div>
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
      <SiteFooter />
    </main>
  );
}

export function SiteFooter() {
  const { isAuthenticated, isLoading } = useConvexAuth();

  function go(path: string) {
    if (isLoading || isAuthenticated) return path;
    return `/login?next=${encodeURIComponent(path)}`;
  }

  return (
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
          <Link href="/tools">Tools</Link>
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
  );
}
