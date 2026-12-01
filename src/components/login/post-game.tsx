"use client";

import { useEffect, useRef } from "react";

const LINES = [
  { name: "homelabber", ago: "2h", body: "what are you actually running this on", votes: 14, face: "#d7dfe4" },
  { name: "quietvm", ago: "4h", body: "just self host it, the cloud bill is silly", votes: 31, face: "#c9d6c2" },
  { name: "agentdesk", ago: "6h", body: "which host are people using for agents", votes: 8, face: "#e6d3c4" },
  { name: "nightbuild", ago: "1d", body: "this took a weekend and it still feels janky", votes: 5, face: "#d5d0ea" },
  { name: "smallserver", ago: "3h", body: "anyone got a cheap box that stays up", votes: 19, face: "#f0d5d8" },
  { name: "threadguy", ago: "8h", body: "is this worth it or am I overcomplicating", votes: 11, face: "#d7e3ea" },
];

const SPEED = 460;
const GRAVITY = 540;

type Floater = {
  root: HTMLElement;
  face: HTMLElement;
  name: HTMLElement;
  ago: HTMLElement;
  body: HTMLElement;
  votes: HTMLElement;
  x: number;
  y: number;
  line: number;
};

function Star() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path fill="currentColor" d="M8 0 9.6 6.4 16 8 9.6 9.6 8 16 6.4 9.6 0 8l6.4-1.6L8 0Z" />
    </svg>
  );
}

export function PostGame() {
  const stageRef = useRef<HTMLDivElement>(null);
  const ninjaRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const dotRefs = useRef<Array<HTMLElement | null>>([]);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const stage = stageRef.current;
    const ninja = ninjaRef.current;
    const arm = armRef.current;
    const star = starRef.current;
    const score = scoreRef.current;
    if (!stage || !ninja || !arm || !star || !score) return;
    const board: HTMLDivElement = stage;
    const figure: HTMLDivElement = ninja;
    const launcher: HTMLDivElement = arm;
    const missile: HTMLDivElement = star;
    const tally: HTMLSpanElement = score;

    const floaters: Floater[] = cardRefs.current.flatMap((root) => {
      if (!root) return [];
      const face = root.querySelector(".login-face");
      const name = root.querySelector("strong");
      const ago = root.querySelector("time");
      const body = root.querySelector("p");
      const votes = root.querySelector(".login-votes");
      if (!(face instanceof HTMLElement) || !(name instanceof HTMLElement) || !(ago instanceof HTMLElement) || !(body instanceof HTMLElement) || !(votes instanceof HTMLElement)) return [];
      return [{ root, face, name, ago, body, votes, x: 0, y: -120, line: 0 }];
    });

    let angle = -0.7;
    let aim = -0.7;
    let hits = 0;
    let lineCursor = 0;
    let shot: { x: number; y: number; vx: number; vy: number } | null = null;
    let last = performance.now();
    let raf = 0;

    function write(floater: Floater, index: number) {
      const line = LINES[index % LINES.length];
      floater.line = index;
      floater.face.style.background = line.face;
      floater.name.textContent = line.name;
      floater.ago.textContent = line.ago;
      floater.body.textContent = line.body;
      floater.votes.textContent = String(line.votes);
    }

    function origin() {
      const stageBox = board.getBoundingClientRect();
      const ninjaBox = figure.getBoundingClientRect();
      return {
        x: ninjaBox.left - stageBox.left + ninjaBox.width * 0.62,
        y: ninjaBox.top - stageBox.top + ninjaBox.height * 0.42,
        width: board.clientWidth,
        height: board.clientHeight,
      };
    }

    function placeCards() {
      const width = board.clientWidth;
      const cardW = Math.min(250, Math.max(180, width * 0.3));
      const right = width - cardW - 20;
      const left = right - cardW - 18;
      const single = left < 150;
      floaters.forEach((floater, index) => {
        floater.root.style.width = `${single ? Math.min(cardW, width - 170) : cardW}px`;
        floater.x = single ? width - cardW - 16 : index === 0 ? left : right;
        floater.y = index === 0 ? 8 : 118;
        floater.root.style.transform = `translate(${floater.x}px, ${floater.y}px)`;
        if (single && index === 1) floater.root.hidden = true;
        else floater.root.hidden = false;
      });
    }

    floaters.forEach((floater, index) => write(floater, index));
    placeCards();

    function onMove(event: PointerEvent) {
      const from = origin();
      const box = board.getBoundingClientRect();
      const next = Math.atan2(event.clientY - (box.top + from.y), event.clientX - (box.left + from.x));
      aim = Math.min(-0.25, Math.max(-1.15, next));
    }

    function onDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, input, textarea")) return;
      if (shot) return;
      onMove(event);
      angle = aim;
      const from = origin();
      shot = {
        x: from.x + Math.cos(angle) * 58,
        y: from.y + Math.sin(angle) * 58,
        vx: Math.cos(angle) * SPEED,
        vy: Math.sin(angle) * SPEED,
      };
      missile.hidden = false;
    }

    function tick(now: number) {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      angle += (aim - angle) * Math.min(1, dt * 10);
      launcher.style.transform = `rotate(${angle}rad)`;

      const from = origin();
      dotRefs.current.forEach((dot, index) => {
        if (!dot) return;
        const t = (index + 1) * 0.07;
        const x = from.x + Math.cos(angle) * SPEED * t;
        const y = from.y + Math.sin(angle) * SPEED * t + 0.5 * GRAVITY * t * t;
        const inside = y < from.height + 8 && x < from.width + 8;
        dot.hidden = !inside;
        dot.style.transform = `translate(${x}px, ${y}px)`;
      });

      for (const floater of floaters) {
        if (floater.root.hidden) continue;
        floater.y += 26 * dt;
        if (floater.y > from.height - 8) {
          lineCursor += 1;
          write(floater, lineCursor + floaters.indexOf(floater));
          floater.y = -floater.root.offsetHeight - 12;
        }
        floater.root.style.transform = `translate(${floater.x}px, ${floater.y}px)`;
      }

      if (shot) {
        shot.vy += GRAVITY * dt;
        shot.x += shot.vx * dt;
        shot.y += shot.vy * dt;
        missile.style.transform = `translate(${shot.x}px, ${shot.y}px) rotate(${Math.atan2(shot.vy, shot.vx)}rad)`;
        for (const floater of floaters) {
          if (floater.root.hidden) continue;
          const w = floater.root.offsetWidth;
          const h = floater.root.offsetHeight;
          if (shot.x > floater.x && shot.x < floater.x + w && shot.y > floater.y && shot.y < floater.y + h) {
            hits += 1;
            tally.textContent = hits === 1 ? "1 down" : `${hits} down`;
            lineCursor += 1;
            write(floater, lineCursor);
            floater.y = -h - 16;
            shot = null;
            break;
          }
        }
        if (shot && (shot.y > from.height + 24 || shot.x > from.width + 24 || shot.x < -24)) shot = null;
        missile.hidden = !shot;
      }

      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("resize", placeCards);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", placeCards);
    };
  }, []);

  return (
    <div className="login-stage" ref={stageRef} aria-hidden="true">
      <div className="login-ninja" ref={ninjaRef}>
        <span className="login-emoji">🥷</span>
        <span className="login-arm" ref={armRef}>
          <i />
          <b><Star /></b>
        </span>
        <span className="login-score" ref={scoreRef} />
      </div>
      {Array.from({ length: 9 }, (_, index) => (
        <i
          key={index}
          className="login-dot"
          ref={(node) => {
            dotRefs.current[index] = node;
          }}
        />
      ))}
      <div className="login-star" ref={starRef} hidden>
        <Star />
      </div>
      {[0, 1].map((index) => (
        <article
          key={index}
          className="login-card"
          ref={(node) => {
            cardRefs.current[index] = node;
          }}
        >
          <span className="login-face" />
          <div>
            <header>
              <strong />
              <time />
            </header>
            <p />
            <footer>
              <span>↑</span>
              <span className="login-votes" />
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
