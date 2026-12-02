"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { glossaryTerm, glossaryTerms } from "@/components/reddit/glossary-terms";

const categories = ["SEO", "AEO", "Marketing", "Reddit"] as const;

export function GlossaryIndex() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number] | "">("");
  const needle = query.trim().toLowerCase();
  const groups = useMemo(() => {
    const matched = glossaryTerms.filter((term) => {
      if (category && term.category !== category) return false;
      if (!needle) return true;
      const extra = [
        ...term.more,
        ...term.sections.flatMap((section) => [section.heading, ...section.body, ...(section.points ?? [])]),
        ...term.questions.flatMap((item) => [item.q, item.a]),
      ];
      return [term.name, term.category, term.definition, term.question, ...extra].join(" ").toLowerCase().includes(needle);
    });
    const sorted = [...matched].sort((a, b) => a.name.localeCompare(b.name));
    const letters = new Map<string, typeof sorted>();
    for (const term of sorted) {
      const letter = term.name.slice(0, 1).toUpperCase();
      const group = letters.get(letter);
      if (group) group.push(term);
      else letters.set(letter, [term]);
    }
    return [...letters.entries()];
  }, [needle, category]);

  return (
    <section className="reddit-panel reddit-entry">
      <h1>Glossary</h1>
      <div className="reddit-entry-grid">
        <div>
          <p className="reddit-glossary-def">Terms used in search, answer engines, marketing, and Reddit.</p>
          <label className="reddit-glossary-find">
            <span>Find a term</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="keyword, citation, subreddit"
            />
          </label>
          {groups.length === 0 ? <p className="reddit-empty">No term matches that.</p> : null}
          {groups.map(([letter, terms]) => (
            <div key={letter} id={`letter-${letter}`}>
              <h2 className="reddit-glossary-letter">{letter}</h2>
              <ul className="reddit-glossary-list">
                {terms.map((term) => (
                  <li key={term.slug}>
                    <Link href={`/glossary/${term.slug}`}>
                      <span className="reddit-glossary-cat">{term.category}</span>
                      <strong>{term.name}</strong>
                      <span>{term.definition}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <aside className="reddit-entry-side reddit-index-side">
          <div>
            <p>Browse</p>
            <button type="button" aria-current={category === "" ? "true" : undefined} onClick={() => setCategory("")}>
              All
            </button>
            {categories.map((item) => (
              <button key={item} type="button" aria-current={category === item ? "true" : undefined} onClick={() => setCategory(item)}>
                {item}
              </button>
            ))}
          </div>
          {groups.length > 0 ? (
            <div>
              <p>Letters</p>
              {groups.map(([letter]) => (
                <a key={letter} href={`#letter-${letter}`}>{letter}</a>
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

export function GlossaryTerm({ slug }: { slug: string }) {
  const term = glossaryTerm(slug);
  if (!term) {
    return (
      <section className="reddit-panel">
        <p className="reddit-kicker">
          <Link href="/glossary">Glossary</Link>
        </p>
        <h1>Glossary</h1>
        <p className="reddit-empty">That term is not here.</p>
      </section>
    );
  }
  const related = term.related.map((item) => glossaryTerm(item)).filter((item) => item !== null);
  const more = glossaryTerms.filter((item) => item.category === term.category && item.slug !== term.slug && !term.related.includes(item.slug));
  const contents = [...term.sections.map((section) => section.heading), "Common questions"];
  return (
    <section className="reddit-panel reddit-entry">
      <p className="reddit-kicker">
        <Link href="/glossary">Glossary</Link>
        <span> · {term.category}</span>
      </p>
      <h1>{term.question}</h1>
      <div className="reddit-entry-grid">
        <div className="reddit-prose">
          <p className="reddit-glossary-def">{term.definition}</p>
          {term.more.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {term.sections.map((section) => (
            <div key={section.heading} id={anchor(section.heading)}>
              <h2>{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.points ? (
                <ul>
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
          <h2 id={anchor("Common questions")}>Common questions</h2>
          {term.questions.map((item) => (
            <div key={item.q} className="reddit-q">
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </div>
        <aside className="reddit-entry-side">
          <div>
            <p>On this page</p>
            {contents.map((heading) => (
              <a key={heading} href={`#${anchor(heading)}`}>{heading}</a>
            ))}
          </div>
          {related.length > 0 ? (
            <div>
              <p>Related</p>
              {related.map((item) => (
                <Link key={item.slug} href={`/glossary/${item.slug}`}>{item.name}</Link>
              ))}
            </div>
          ) : null}
          {more.length > 0 ? (
            <div>
              <p>More in {term.category}</p>
              {more.map((item) => (
                <Link key={item.slug} href={`/glossary/${item.slug}`}>{item.name}</Link>
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

function anchor(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
