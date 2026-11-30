import Link from "next/link";
import type { ReactNode } from "react";

export function Wordmark() {
  return (
    <Link href="/" className="ninja-mark">
      <span aria-hidden="true">🥷</span>
      Keyword Ninja
    </Link>
  );
}

export function Studio({
  step,
  children,
  preview,
  onSignOut,
}: {
  step: number;
  children: ReactNode;
  preview: ReactNode;
  onSignOut?: () => void;
}) {
  return (
    <div className="studio-screen">
      <section className="studio-form">
        <header className="studio-top">
          <Wordmark />
          <ol className="dots" aria-label="Progress">
            {Array.from({ length: 7 }, (_, index) => (
              <li key={index} data-on={index === step ? "true" : "false"} />
            ))}
          </ol>
          {onSignOut ? (
            <button type="button" className="quiet" onClick={onSignOut}>
              Sign out
            </button>
          ) : (
            <span />
          )}
        </header>
        <div className="studio-main">{children}</div>
      </section>
      <aside className="studio-stage">
        <div className="preview-wrap">
          <div className="preview-rail" aria-hidden="true">
            <i />
            <i />
            <i />
            <b />
          </div>
          {preview}
        </div>
      </aside>
    </div>
  );
}

export function BrandMark({ name, logoUrl }: { name?: string; logoUrl?: string | null }) {
  const letter = (name || "?").slice(0, 1).toUpperCase();
  return (
    <span className="mark">
      {logoUrl ? <img src={logoUrl} alt="" /> : letter}
    </span>
  );
}

export function ProductPreview({
  name,
  domain,
  logoUrl,
  variant,
  topics = [],
  competitors = [],
}: {
  name: string;
  domain?: string;
  logoUrl?: string | null;
  variant: "overview" | "market" | "topics";
  topics?: string[];
  competitors?: { name: string; logoUrl?: string | null }[];
}) {
  return (
    <div className="preview-card">
      <div className="preview-head">
        <BrandMark name={name} logoUrl={logoUrl} />
        <div>
          <strong>{name || "Your company"}</strong>
          {domain ? <small>{domain}</small> : null}
        </div>
      </div>
      <div className="preview-tabs">
        {["Overview", "Prompts", "Competitors", "Answers", "Sources", "Pages", "Accuracy"].map((tab) => (
          <span key={tab} data-on={tab === (variant === "topics" ? "Prompts" : "Overview") ? "true" : "false"}>
            {tab}
          </span>
        ))}
      </div>
      <div className="preview-body">
        {variant === "topics" ? (
          <>
            <h2>Topics</h2>
            <p>Tracked topics and available brand rankings.</p>
            <ul className="topic-list">
              {topics.length === 0 ? <li>Topics appear here as questions are saved.</li> : null}
              {topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2>Visibility score</h2>
            <p>How often {name || "your brand"} appears in AI answers.</p>
            <div className="score-row">
              <div>
                <span>VISIBILITY SCORE</span>
                <strong>—</strong>
              </div>
              <div>
                <span>CITATION SHARE</span>
                <strong>—</strong>
              </div>
              <div>
                <span>AVG POSITION</span>
                <strong>—</strong>
              </div>
            </div>
            {variant === "market" && competitors.length > 0 ? (
              <div className="logo-row">
                {competitors.map((item) => (
                  <BrandMark key={item.name} name={item.name} logoUrl={item.logoUrl} />
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
