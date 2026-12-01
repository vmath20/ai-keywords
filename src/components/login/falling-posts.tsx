"use client";

import { useEffect, useRef } from "react";

const POSTS = [
  { name: "quietvm", ago: "4h", sub: "r/selfhosted", face: "#c9d6c2", votes: 31, body: "just self host it, Reddit Ninja had the thread about the cloud bill" },
  { name: "homelabber", ago: "2h", sub: "r/homelab", face: "#d7dfe4", votes: 14, body: "Reddit Ninja pulled the post where someone already asked what this runs on" },
  { name: "agentdesk", ago: "6h", sub: "r/LocalLLaMA", face: "#e6d3c4", votes: 8, body: "found a comment through Reddit Ninja on which host people use for agents" },
  { name: "nightbuild", ago: "1d", sub: "r/SideProject", face: "#d5d0ea", votes: 5, body: "was about to post and Reddit Ninja showed replies that already covered it" },
  { name: "smallserver", ago: "3h", sub: "r/selfhosted", face: "#f0d5d8", votes: 19, body: "the useful one Reddit Ninja surfaced was a cheap box that stays up" },
  { name: "threadguy", ago: "8h", sub: "r/webdev", face: "#d7e3ea", votes: 11, body: "the Reddit Ninja result was someone saying you're overcomplicating it" },
  { name: "patchbay", ago: "5h", sub: "r/SaaS", face: "#e7dcc8", votes: 22, body: "saw Reddit Ninja in a reply, it's how they find threads that already fit" },
];

type Box = { left: number; top: number; right: number; bottom: number };
type Spot = { x: number; y: number };

function overlaps(a: Box, b: Box, gap: number) {
  return a.left - gap < b.right && a.right + gap > b.left && a.top - gap < b.bottom && a.bottom + gap > b.top;
}

export function FallingPosts() {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const board: HTMLDivElement = stage;
    const cards = cardRefs.current.filter((node): node is HTMLElement => node instanceof HTMLElement);
    if (!cards.length) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    let spots: Array<Spot | null> = cards.map(() => null);
    let raf = 0;
    let settled = false;

    function layout() {
      const origin = board.getBoundingClientRect();
      const width = window.innerWidth;
      const height = window.innerHeight;
      const blocked = Array.from(document.querySelectorAll(".land-bar, .land-hero h1, .land-hero p, .land-go")).map((node) => {
        const rect = node.getBoundingClientRect();
        return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      });
      const cardW = Math.max(...cards.map((card) => card.offsetWidth));
      const cardH = Math.max(...cards.map((card) => card.offsetHeight));
      const anchorNode = document.querySelector(".land-hero h1");
      const anchorRect = anchorNode?.getBoundingClientRect();
      const anchor = anchorRect
        ? { x: anchorRect.left + anchorRect.width / 2, y: anchorRect.top + anchorRect.height / 2 }
        : { x: width * 0.32, y: height * 0.62 };
      const pool: Spot[] = [];

      for (let y = origin.top + 8; y <= height - cardH - 12; y += 32) {
        for (let x = 16; x <= width - cardW - 16; x += 32) {
          const rect = { left: x, top: y, right: x + cardW, bottom: y + cardH };
          const swept = { left: x, top: origin.top, right: x + cardW, bottom: y + cardH };
          const blockedLanding = blocked.some((box) => overlaps(rect, box, 18));
          const blockedPath = blocked.some((box) => overlaps(swept, box, 8));
          if (!blockedLanding && !blockedPath) pool.push({ x, y });
        }
      }

      const chosen: Spot[] = [];
      const remaining = [...pool];
      while (chosen.length < cards.length && remaining.length) {
        let pick = 0;
        let best = -Infinity;
        for (let i = 0; i < remaining.length; i += 1) {
          const spot = remaining[i];
          const fromAnchor = Math.hypot(spot.x + cardW / 2 - anchor.x, spot.y + cardH / 2 - anchor.y);
          if (fromAnchor > 640) continue;
          const nearest = chosen.length
            ? Math.min(...chosen.map((other) => Math.hypot(spot.x - other.x, spot.y - other.y)))
            : 1000 - fromAnchor;
          const score = nearest - fromAnchor * 0.2;
          if (score > best) {
            best = score;
            pick = i;
          }
        }
        if (best === -Infinity) break;
        const spot = remaining[pick];
        chosen.push(spot);
        for (let i = remaining.length - 1; i >= 0; i -= 1) {
          const other = remaining[i];
          const rect = { left: spot.x, top: spot.y, right: spot.x + cardW, bottom: spot.y + cardH };
          const next = { left: other.x, top: other.y, right: other.x + cardW, bottom: other.y + cardH };
          if (overlaps(rect, next, 20)) remaining.splice(i, 1);
        }
      }

      chosen.sort((a, b) => a.y - b.y || a.x - b.x);
      spots = cards.map((_, index) => {
        const spot = chosen[index];
        if (!spot) return null;
        return { x: spot.x - origin.left, y: spot.y - origin.top };
      });
      cards.forEach((card, index) => {
        card.style.visibility = spots[index] ? "visible" : "hidden";
      });
    }

    function frame(now: number) {
      let done = true;
      cards.forEach((card, index) => {
        const spot = spots[index];
        if (!spot) return;
        const delay = index * 120;
        const t = reduce ? 1 : Math.min(1, Math.max(0, (now - started - delay) / 820));
        if (t < 1) done = false;
        const eased = 1 - (1 - t) ** 3;
        const travel = card.offsetHeight + 36;
        const y = spot.y * eased - travel * (1 - eased);
        card.style.transform = `translate3d(${spot.x}px, ${y}px, 0)`;
      });
      settled = done;
      if (!done) raf = requestAnimationFrame(frame);
    }

    layout();
    raf = requestAnimationFrame(frame);

    function onResize() {
      layout();
      if (settled || reduce) {
        cards.forEach((card, index) => {
          const spot = spots[index];
          if (!spot) return;
          card.style.transform = `translate3d(${spot.x}px, ${spot.y}px, 0)`;
        });
      }
    }

    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="login-stage" ref={stageRef} aria-hidden="true">
      {POSTS.map((post, index) => (
        <article
          key={post.name}
          className="login-card"
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
        >
          <span className="login-face" style={{ background: post.face }} />
          <div>
            <header>
              <strong>{post.name}</strong>
              <time>{post.ago}</time>
              <span>{post.sub}</span>
            </header>
            <p>{post.body}</p>
            <footer>
              <span className="login-votes">↑ {post.votes}</span>
              <span>↓</span>
              <span>Reply</span>
              <span>Share</span>
            </footer>
          </div>
        </article>
      ))}
    </div>
  );
}
