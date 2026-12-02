import type { ReactNode } from "react";
import Link from "next/link";
import { toolCatalog } from "@/lib/tools/catalog";
import "./kit.css";

const art: Record<string, ReactNode> = {
  audience: <BarsArt />,
  trend: <TrendArt />,
  "best-time": <HeatArt />,
};

const icons: Record<string, ReactNode> = {
  audience: <BarsIcon />,
  trend: <TrendIcon />,
  "best-time": <ClockIcon />,
  compare: <ColumnsIcon />,
  benchmark: <ScoreIcon />,
  "can-i-post": <DocIcon />,
  related: <NodesIcon />,
  comments: <ChatIcon />,
  shadowban: <UserIcon />,
};

export function FreeTools() {
  return (
    <section className="kit">
      <header className="kit-head">
        <div>
          <h1>Free tools</h1>
          <p>Find where to show up, when to post, and whether the room will allow it.</p>
        </div>
        <div className="kit-count">
          <div>
            <strong>{toolCatalog.length}</strong>
            <span>TOOLS</span>
          </div>
        </div>
      </header>
      <div className="kit-grid">
        {toolCatalog.map((tool) => (
          <Link key={tool.slug} href={`/reddit/tools/${tool.slug}`} className={`kit-card ${tool.size}`}>
            {tool.size === "feature" ? (
              <div className="kit-art">
                <div className="kit-art-label">
                  <span>Reddit</span>
                  <span>Featured</span>
                </div>
                {art[tool.slug]}
              </div>
            ) : null}
            <div className={`kit-foot${tool.size === "half" ? " kit-compact" : ""}`}>
              <span className="kit-mark" aria-hidden="true">{icons[tool.slug]}</span>
              <h2>{tool.name}</h2>
              {tool.size === "half" ? <span className="kit-chip">{tool.chip}</span> : null}
              <p>{tool.detail}</p>
              <span className="kit-open">Open →</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function BarsArt() {
  return (
    <svg viewBox="0 0 280 140" aria-hidden="true">
      <rect x="36" y="78" width="36" height="40" rx="6" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
      <rect x="86" y="48" width="36" height="70" rx="6" fill="#3b6bff" stroke="#1c1917" strokeWidth="3" />
      <rect x="136" y="28" width="36" height="90" rx="6" fill="#3b6bff" stroke="#1c1917" strokeWidth="3" />
      <rect x="186" y="62" width="36" height="56" rx="6" fill="#ffe14a" stroke="#1c1917" strokeWidth="3" />
    </svg>
  );
}

function TrendArt() {
  return (
    <svg viewBox="0 0 280 140" aria-hidden="true">
      <path d="M32 108h216" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
      <path d="M40 96l36-18 32 10 40-36 48-16 36 8" fill="none" stroke="#3b6bff" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="76" cy="78" r="6" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
      <circle cx="148" cy="52" r="6" fill="#ffe14a" stroke="#1c1917" strokeWidth="3" />
      <circle cx="232" cy="44" r="6" fill="#3b6bff" stroke="#1c1917" strokeWidth="3" />
    </svg>
  );
}

function HeatArt() {
  return (
    <svg viewBox="0 0 280 140" aria-hidden="true">
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => {
          const hot = (row + col) % 4 === 0 || (row === 2 && col > 4 && col < 8);
          return (
            <rect
              key={`${row}-${col}`}
              x={28 + col * 23}
              y={18 + row * 22}
              width="16"
              height="14"
              rx="3"
              fill={hot ? "#3b6bff" : "#fffdf8"}
              stroke="#1c1917"
              strokeWidth="2"
            />
          );
        }),
      )}
    </svg>
  );
}

function BarsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 16v3M10 11v8M15 7v12M20 13v6" strokeLinecap="round" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 16l5-5 3 3 8-8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M14 6h6v6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ColumnsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="4" y="10" width="4" height="8" rx="1" />
      <rect x="10" y="6" width="4" height="12" rx="1" />
      <rect x="16" y="8" width="4" height="10" rx="1" />
    </svg>
  );
}

function ScoreIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 16V8M10 16v-5M15 16V6M20 16v-3" strokeLinecap="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M6 19c1.2-3 3.2-4.5 6-4.5S16.8 16 18 19" strokeLinecap="round" />
    </svg>
  );
}

function DocIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 4h7l4 4v12H7z" strokeLinejoin="round" />
      <path d="M14 4v4h4M9 13h6M9 17h4" strokeLinecap="round" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="7" />
      <path d="M12 8.5V12l2.5 2" strokeLinecap="round" />
    </svg>
  );
}

function NodesIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="7" cy="8" r="2.4" />
      <circle cx="17" cy="7" r="2.4" />
      <circle cx="12" cy="17" r="2.4" />
      <path d="M9 9.2l2.2 6M15 9l-2.2 6" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6 7h12v8H9l-3 3z" strokeLinejoin="round" />
    </svg>
  );
}
