import Link from "next/link";
import type { ReactNode } from "react";
import { NinjaMark } from "@/components/ninja-mark";
import "../reddit/reddit.css";

const links = [
  { href: "/reddit", label: "Home" },
  { href: "/reddit/keywords", label: "Keywords" },
  { href: "/reddit/subreddits", label: "Subreddits" },
  { href: "/reddit/search", label: "Search" },
  { href: "/reddit/board", label: "Map" },
  { href: "/reddit/history", label: "History" },
  { href: "/reddit/blogs", label: "Blogs" },
  { href: "/glossary", label: "Glossary" },
];

export default function GlossaryLayout({ children }: { children: ReactNode }) {
  return (
    <div className="reddit">
      <header className="reddit-bar">
        <div className="reddit-brand">
          <Link href="/" className="reddit-mark">
            <NinjaMark />
            Reddit Ninja
          </Link>
          <nav className="reddit-nav">
            {links.map((item) => (
              <Link key={item.href} href={item.href} aria-current={item.href === "/glossary" ? "page" : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
