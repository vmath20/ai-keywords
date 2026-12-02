import type { Metadata } from "next";
import Link from "next/link";
import { ToolShell } from "@/components/tools/shell";

export const metadata: Metadata = {
  title: "Free Reddit tools",
  description: "Shadowban check, posting rules, best time to post, related subreddits, and comment search. No account.",
};

const TOOLS = [
  { href: "/tools/shadowban", name: "Shadowban check", detail: "See whether a username is public, suspended, or missing." },
  { href: "/tools/can-i-post", name: "Can I post this here?", detail: "Read a subreddit’s public rules against a title or a draft." },
  { href: "/tools/best-time", name: "Best time to post", detail: "A heatmap of when this month’s top posts went up." },
  { href: "/tools/related", name: "Related subreddits", detail: "Nearby communities, with members and this week’s activity." },
  { href: "/tools/comments", name: "Comment search", detail: "Find comments, not just posts, that mention a phrase." },
];

export default function ToolsPage() {
  return (
    <ToolShell current="/tools">
      <section className="reddit-panel">
        <p className="reddit-kicker">Free</p>
        <h1>Tools</h1>
        <p className="tool-lead">Five lookups you can run without an account. The answer shows up on the page.</p>
        <ul className="tool-index">
          {TOOLS.map((tool) => (
            <li key={tool.href}>
              <Link href={tool.href}>
                <strong>{tool.name}</strong>
                <span>{tool.detail}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ToolShell>
  );
}
