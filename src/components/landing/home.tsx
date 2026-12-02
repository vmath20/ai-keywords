"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useConvexAuth } from "convex/react";
import { NinjaMark } from "@/components/ninja-mark";
import { toolCatalog } from "@/lib/tools/catalog";
import { siteOrigin } from "@/lib/pending-site";
import "./home.css";

const PRODUCT = [
  { href: "/reddit", label: "Find threads", detail: "Paste a domain and read the matches." },
  { href: "/reddit/keywords", label: "Keywords", detail: "Check a phrase against new posts." },
  { href: "/reddit/subreddits", label: "Subreddits", detail: "The communities from a lookup." },
  { href: "/reddit/board", label: "Map", detail: "Phrases beside the rooms they showed up in." },
  { href: "/reddit/history", label: "History", detail: "Lookups you have already run." },
  { href: "/reddit/blogs", label: "Notes", detail: "Short reading on how the search works." },
];

const FACTS = [
  { title: "Public threads", detail: "Posts and comments already on Reddit, plus the page you paste." },
  { title: "A draft you copy", detail: "The reply stays in your account until you decide to use it." },
  { title: "You still post it", detail: "Reddit Ninja does not submit posts, comments, or messages." },
];

const FEATURES = [
  {
    kicker: "Lookup",
    title: "The communities, from the threads.",
    body: "Paste a domain. The lookup reads the public site, then returns the subreddits, posts, and comments where that product fits.",
    points: ["Subreddits named on the matching posts", "The post or comment, with a link back", "A draft reply stored with the lookup"],
    href: "/reddit",
    link: "Find threads",
  },
  {
    kicker: "Keywords",
    title: "A phrase you want to keep seeing.",
    body: "Save a keyword and run a check. You get the posts that mention it, with the subreddit and a way back to the thread.",
    points: ["A phrase you choose", "The subreddit on each hit", "Past lookups kept in history"],
    href: "/reddit/keywords",
    link: "Open keywords",
  },
  {
    kicker: "Map",
    title: "Questions, lined up with the rooms.",
    body: "Type the thing people ask. The map groups those phrases against the subreddits where a public search found them.",
    points: ["A question in your words", "The communities that came back", "A place to start the next reply"],
    href: "/reddit/board",
    link: "Open the map",
  },
  {
    kicker: "Tools",
    title: "The post, before you write it.",
    body: "Nine tools for the room itself. Where a phrase shows up, whether that sample is growing, when this month’s top posts went up, and whether a draft conflicts with the public rules.",
    points: ["Audience map and mention trend", "Best time and the score bar", "Public rules checked against a draft"],
    href: "/reddit/tools",
    link: "See the tools",
  },
];

const ALONE = [
  ["Start", "A search box and the communities you already know."],
  ["The room", "Whichever subreddit you thought of first."],
  ["The reply", "A blank composer."],
  ["The hour", "Whenever you happen to be at the keyboard."],
  ["The rules", "Visible after a moderator removes the post."],
];

const WITH = [
  ["Start", "A domain, then the posts and comments that matched."],
  ["The room", "Subreddits named on those matching threads."],
  ["The reply", "A draft tied to that post, which you can edit."],
  ["The hour", "This month’s top posts, shown in your timezone."],
  ["The rules", "The public rules read against the draft first."],
];

const QUESTIONS = [
  {
    q: "Does Reddit Ninja post or message anyone?",
    a: "No. A lookup can draft a reply and store it on your account. You copy it. Nothing is submitted to Reddit for you.",
  },
  {
    q: "What gets read when I paste a domain?",
    a: "Public pages on that site, brand information for the domain, and public Reddit posts and comments. Sign-in uses Google for your name, email, and profile picture. We do not ask Google for your contacts, files, or mailbox.",
  },
  {
    q: "What comes back from a lookup?",
    a: "The subreddits, posts, and comments where the product fits, and a draft reply when you ask for one. The draft is written from that thread, the product description in your settings, your reply rules, and the public rules and recent posts of the subreddit.",
  },
  {
    q: "Do the charts include every mention on Reddit?",
    a: "No. Audience map and mention trend use the posts a public search returned. Best time and the score bar use this month’s top posts in that community. The label on each result says what the sample is.",
  },
  {
    q: "Can the shadowban check prove an account is banned?",
    a: "It can show a public profile, a suspension, or a name with no public profile. A hidden account and a name nobody has used look the same from the outside.",
  },
  {
    q: "How do I delete my account?",
    a: "Email vaibhavrichmishra@gmail.com from the address on the account and ask for it to be deleted.",
  },
];

export function Landing() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const enter = isAuthenticated ? "/reddit" : "/login?next=%2Freddit";
  const [open, setOpen] = useState<"product" | "tools" | null>(null);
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
        <button type="button" className="land-burger" aria-expanded={menu} onClick={() => { setOpen(null); setMenu((value) => !value); }}>
          Menu
        </button>
        <nav className="land-nav" data-open={menu}>
          <div className="land-drop">
            <button type="button" aria-expanded={open === "product"} onClick={() => setOpen((value) => value === "product" ? null : "product")}>
              Product
            </button>
            {open === "product" ? (
              <div className="land-pop" role="menu">
                {PRODUCT.map((item) => (
                  <Link key={item.href} href={go(item.href)} role="menuitem" onClick={() => { setOpen(null); setMenu(false); }}>
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          <div className="land-drop">
            <button type="button" aria-expanded={open === "tools"} onClick={() => setOpen((value) => value === "tools" ? null : "tools")}>
              Tools
            </button>
            {open === "tools" ? (
              <div className="land-pop" role="menu">
                <Link href={go("/reddit/tools")} role="menuitem" onClick={() => { setOpen(null); setMenu(false); }}>
                  <strong>All tools</strong>
                  <span>The nine free tools, on their own pages.</span>
                </Link>
                {toolCatalog.map((tool) => (
                  <Link key={tool.slug} href={go(`/reddit/tools/${tool.slug}`)} role="menuitem" onClick={() => { setOpen(null); setMenu(false); }}>
                    <strong>{tool.name}</strong>
                    <span>{tool.detail}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          <Link href="/glossary" onClick={() => setMenu(false)}>Glossary</Link>
          <Link href={enter} className="land-signin" onClick={() => setMenu(false)}>{isAuthenticated ? "Dashboard" : "Sign in"}</Link>
          <Link href={enter} className="land-start" onClick={() => setMenu(false)}>Get started</Link>
        </nav>
      </header>

      <section className="land-hero">
        <p>For people who sell on Reddit</p>
        <h1>
          <span>Find the threads.</span>
          <span>You build the product.</span>
          <span>We find who’s asking.</span>
        </h1>
        <p className="land-copy">
          Paste a domain. You get the subreddits they use, the posts and comments where the product fits, and a reply you can copy.
        </p>
        <div className="land-actions">
          <DomainForm authenticated={isAuthenticated} loading={isLoading} />
          <Link href={go("/reddit/tools")} className="land-secondary">See the free tools</Link>
        </div>
      </section>

      <section className="land-stage" aria-label="Example of a lookup">
        <div className="stage-app">
          <aside>
            <p>habitkit.com</p>
            <span>Home</span>
            <span>Keywords</span>
            <span>Subreddits</span>
            <span>Map</span>
          </aside>
          <div>
            <p className="stage-kicker">Example</p>
            <h2>Threads where this fits</h2>
            <ul>
              <li>
                <strong>r/productivity</strong>
                <span>What do you use when a streak app starts to feel like a chore?</span>
              </li>
              <li>
                <strong>r/getdisciplined</strong>
                <span>I keep the habit for a week and then drop it. What actually stuck?</span>
              </li>
            </ul>
            <div className="stage-draft">
              <p>Draft</p>
              <p>The drop-off was the reminder, not the habit. I stopped counting days and kept one line for what I did today.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="land-facts">
        {FACTS.map((fact) => (
          <article key={fact.title}>
            <h2>{fact.title}</h2>
            <p>{fact.detail}</p>
          </article>
        ))}
      </section>

      <section className="land-lead">
        <h2>We read the thread. You decide what to say.</h2>
        <p>A lookup, a keyword check, a map, and the tools around a single post. The same account, the same public Reddit.</p>
      </section>

      <section className="land-features">
        {FEATURES.map((feature) => (
          <article key={feature.title}>
            <p>{feature.kicker}</p>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
            <ul>
              {feature.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <Link href={go(feature.href)}>{feature.link}</Link>
          </article>
        ))}
      </section>

      <section className="land-compare">
        <div>
          <h2>Searching it yourself</h2>
          <dl>
            {ALONE.map(([label, detail]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="land-compare-us">
          <h2>With Reddit Ninja</h2>
          <dl>
            {WITH.map(([label, detail]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="land-paths">
        <div>
          <h2>Start from a domain, or start from a tool.</h2>
          <p>Both live in the signed-in app. There is no separate checkout on this page.</p>
        </div>
        <div className="land-path-grid">
          <article>
            <p>Lookup</p>
            <h3>Find the threads</h3>
            <ul>
              <li>Paste the site</li>
              <li>Read the posts and comments that matched</li>
              <li>Copy a draft, then edit it</li>
            </ul>
            <Link href={enter}>Get started</Link>
          </article>
          <article>
            <p>Tools</p>
            <h3>Read the room first</h3>
            <ul>
              <li>Audience map, trend, and best time</li>
              <li>Score bar, rules, and related communities</li>
              <li>Comment search and a shadowban check</li>
            </ul>
            <Link href={go("/reddit/tools")}>Open the tools</Link>
          </article>
        </div>
      </section>

      <section className="land-faq">
        <h2>Questions</h2>
        {QUESTIONS.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <section className="land-close">
        <h2>Less guessing. More of the right threads.</h2>
        <p>Paste a domain, or open a tool and read one community before you post.</p>
        <div className="land-actions">
          <DomainForm authenticated={isAuthenticated} loading={isLoading} />
          <Link href={go("/reddit/tools")} className="land-secondary">See the free tools</Link>
        </div>
      </section>

      <footer className="land-foot">
        <div>
          <p className="land-home"><NinjaMark /> Reddit Ninja</p>
          <p>Public Reddit, a draft you can copy, and the post still yours.</p>
        </div>
        <div>
          <p>Product</p>
          {PRODUCT.map((item) => <Link key={item.href} href={go(item.href)}>{item.label}</Link>)}
        </div>
        <div>
          <p>Tools</p>
          <Link href={go("/reddit/tools")}>All tools</Link>
          {toolCatalog.slice(0, 4).map((tool) => (
            <Link key={tool.slug} href={go(`/reddit/tools/${tool.slug}`)}>{tool.name}</Link>
          ))}
        </div>
        <div>
          <p>Site</p>
          <Link href="/glossary">Glossary</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </footer>
    </main>
  );
}

function DomainForm({ authenticated, loading }: { authenticated: boolean; loading: boolean }) {
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    let domain = "";
    try {
      domain = siteOrigin(website).domain;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enter a full website, like example.com.");
      return;
    }
    const target = `/reddit?domain=${encodeURIComponent(domain)}`;
    if (loading || authenticated) {
      window.location.assign(target);
      return;
    }
    window.location.assign(`/login?next=${encodeURIComponent(target)}`);
  }

  return (
    <form className="land-form" onSubmit={submit}>
      <input
        value={website}
        onChange={(event) => {
          setWebsite(event.target.value);
          if (error) setError("");
        }}
        placeholder="yourproduct.com"
        aria-label="Website"
        inputMode="url"
        autoComplete="url"
        required
      />
      <button type="submit" disabled={!website.trim()}>
        Find threads
      </button>
      {error ? <p className="land-error">{error}</p> : null}
    </form>
  );
}
