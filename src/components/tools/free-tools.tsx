"use client";

import { Fragment, useState, type ReactNode } from "react";
import { BestTimeTool, CanPostTool, CommentsTool, RelatedTool, ShadowbanTool } from "@/components/tools/panels";
import "./kit.css";

type ToolId = "shadowban" | "post" | "time" | "related" | "comments";

const TOOLS: {
  id: ToolId;
  name: string;
  detail: string;
  chip: string;
  size: "feature" | "half";
  art: ReactNode;
  icon: ReactNode;
  panel: ReactNode;
}[] = [
  {
    id: "shadowban",
    name: "Shadowban check",
    detail: "See whether a username is public, suspended, or missing.",
    chip: "Account",
    size: "feature",
    art: <ShadowArt />,
    icon: <UserIcon />,
    panel: <ShadowbanTool />,
  },
  {
    id: "post",
    name: "Can I post",
    detail: "Read a community’s public rules against a title or a draft.",
    chip: "Draft",
    size: "feature",
    art: <DraftArt />,
    icon: <DocIcon />,
    panel: <CanPostTool />,
  },
  {
    id: "time",
    name: "Best time",
    detail: "When this month’s top posts went up, in your timezone.",
    chip: "Time",
    size: "feature",
    art: <HeatArt />,
    icon: <ClockIcon />,
    panel: <BestTimeTool />,
  },
  {
    id: "related",
    name: "Related subs",
    detail: "Nearby communities, with members and this week’s activity.",
    chip: "Subs",
    size: "half",
    art: null,
    icon: <NodesIcon />,
    panel: <RelatedTool />,
  },
  {
    id: "comments",
    name: "Comment search",
    detail: "Find comments, not just posts, that mention a phrase.",
    chip: "Search",
    size: "half",
    art: null,
    icon: <ChatIcon />,
    panel: <CommentsTool />,
  },
];

export function FreeTools() {
  const [open, setOpen] = useState<ToolId | null>(null);

  function toggle(id: ToolId) {
    setOpen((current) => (current === id ? null : id));
  }

  return (
    <section className="kit">
      <header className="kit-head">
        <div>
          <h1>Free tools</h1>
          <p>Check an account, a draft, a community, or a comment.</p>
        </div>
        <div className="kit-count">
          <div>
            <strong>5</strong>
            <span>TOOLS</span>
          </div>
          <button type="button" aria-label={open ? "Close the open tool" : "Open the first tool"} onClick={() => toggle(open ?? "shadowban")}>
            →
          </button>
        </div>
      </header>
      <div className="kit-grid">
        {TOOLS.map((tool) => {
          const isOpen = open === tool.id;
          return (
            <Fragment key={tool.id}>
              <article className={`kit-card ${tool.size}`} data-open={isOpen}>
                {tool.size === "feature" ? (
                  <div className="kit-art">
                    <div className="kit-art-label">
                      <span>Reddit</span>
                      <span>Featured</span>
                    </div>
                    {tool.art}
                  </div>
                ) : null}
                <div className={`kit-foot${tool.size === "half" ? " kit-compact" : ""}`}>
                  <span className="kit-mark" aria-hidden="true">{tool.icon}</span>
                  <h2>{tool.name}</h2>
                  {tool.size === "half" ? <span className="kit-chip">{tool.chip}</span> : null}
                  <p>{tool.detail}</p>
                  <button type="button" aria-expanded={isOpen} aria-controls={`tool-${tool.id}`} onClick={() => toggle(tool.id)}>
                    {isOpen ? "Close" : "Open"} →
                  </button>
                </div>
              </article>
              {isOpen ? (
                <div className="kit-drop" id={`tool-${tool.id}`}>
                  {tool.panel}
                </div>
              ) : null}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

function ShadowArt() {
  return (
    <svg viewBox="0 0 280 140" aria-hidden="true">
      <rect x="18" y="16" width="150" height="108" rx="12" fill="#3b6bff" stroke="#1c1917" strokeWidth="3" />
      <circle cx="58" cy="58" r="18" fill="#ffe14a" stroke="#1c1917" strokeWidth="3" />
      <path d="M40 104c6-16 16-24 18-24s12 8 18 24" fill="#fff" stroke="#1c1917" strokeWidth="3" />
      <rect x="92" y="46" width="58" height="8" rx="4" fill="#fff" />
      <rect x="92" y="62" width="42" height="8" rx="4" fill="#fff" opacity="0.8" />
      <rect x="186" y="36" width="76" height="44" rx="10" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
      <path d="M206 58h36M206 68h24" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
      <circle cx="248" cy="96" r="16" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
      <path d="M242 96h12M248 90v12" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function DraftArt() {
  return (
    <svg viewBox="0 0 280 140" aria-hidden="true">
      <rect x="46" y="18" width="188" height="108" rx="12" fill="#fffdf8" stroke="#1c1917" strokeWidth="3" />
      <path d="M46 42h188" stroke="#1c1917" strokeWidth="3" />
      <circle cx="66" cy="30" r="4" fill="#3b6bff" />
      <circle cx="80" cy="30" r="4" fill="#ffe14a" />
      <rect x="66" y="58" width="120" height="8" rx="4" fill="#1c1917" />
      <rect x="66" y="76" width="96" height="8" rx="4" fill="#1c1917" opacity="0.35" />
      <rect x="66" y="94" width="70" height="8" rx="4" fill="#1c1917" opacity="0.2" />
      <circle cx="206" cy="96" r="18" fill="#3b6bff" stroke="#1c1917" strokeWidth="3" />
      <path d="M197 96l6 6 12-14" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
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
