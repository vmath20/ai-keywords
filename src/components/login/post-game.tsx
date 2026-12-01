"use client";

import { useEffect, useRef, useState } from "react";

const LINES = [
  { name: "homelabber", ago: "2h", body: "what are you actually running this on", votes: 14 },
  { name: "quietvm", ago: "4h", body: "just self host it, the cloud bill is silly", votes: 31 },
  { name: "agentdesk", ago: "6h", body: "which host are people using for agents", votes: 8 },
  { name: "nightbuild", ago: "1d", body: "this took a weekend and it still feels janky", votes: 5 },
  { name: "smallserver", ago: "3h", body: "anyone got a cheap box that stays up", votes: 19 },
  { name: "threadguy", ago: "8h", body: "is this worth it or am I overcomplicating", votes: 11 },
];

const FACES = ["#d7dfe4", "#c9d6c2", "#e6d3c4", "#d5d0ea", "#f0d5d8"];

const NINJA = [
  "......hhhhhh........",
  "....hhhhhhhhhh......",
  "...hhh......hhh.....",
  "...hh.ee..ee.hh.....",
  "...hhh......hhh.....",
  "....hhhhhhhhhh......",
  "......hhgghh........",
  ".....hhhhhhhh.......",
  "....hh.hhhh.hh......",
  "...hs...hh...sh.....",
  "..h.....hh.....h....",
  ".........hh.........",
  "........h..h........",
  ".......hh..hh.......",
  "......hhh..hhh......",
  ".....hhhh..hhhh.....",
  ".......bbbbbbbb.....",
];

const INK = "#1c1917";
const PAPER = "#f6f3ec";
const GREEN = "#1f6b4a";
const SKIN = "#e7c9a4";
const STONE = "#d9d3c7";
const AIM = "#2a3140";

const COLORS: Record<string, string> = {
  h: INK,
  e: PAPER,
  g: GREEN,
  s: SKIN,
  b: STONE,
};

type Card = {
  id: number;
  name: string;
  ago: string;
  body: string;
  votes: number;
  face: string;
  x: number;
  y: number;
  vy: number;
};

export function PostGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodes = useRef(new Map<number, HTMLElement>());
  const [cards, setCards] = useState<Card[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    const surface: HTMLCanvasElement = canvas;
    const draw: CanvasRenderingContext2D = pen;

    let width = 0;
    let height = 0;
    let angle = -0.85;
    let frame = 0;
    let hits = 0;
    let spawnIn = 30;
    let nextId = 1;
    let raf = 0;
    const live: Card[] = [];
    let star: { x: number; y: number; vx: number; vy: number } | null = null;

    function place() {
      const scale = width < 760 ? 4 : 5;
      const ninjaW = NINJA[0].length * scale;
      const ninjaH = NINJA.length * scale;
      const x = 28;
      const y = Math.max(78, Math.min(height * 0.34, 300) - ninjaH);
      return {
        scale,
        x,
        y,
        handX: x + ninjaW * 0.78,
        handY: y + ninjaH * 0.46,
        floor: Math.min(height * 0.5, y + ninjaH + 70),
      };
    }

    function resize() {
      const rect = surface.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      surface.width = Math.floor(width * dpr);
      surface.height = Math.floor(height * dpr);
      draw.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function paintNinja(x: number, y: number, scale: number) {
      NINJA.forEach((row, iy) => {
        for (let ix = 0; ix < row.length; ix += 1) {
          const color = COLORS[row[ix]];
          if (!color) continue;
          draw.fillStyle = color;
          draw.fillRect(x + ix * scale, y + iy * scale, scale, scale);
        }
      });
    }

    function aimAt(clientX: number, clientY: number) {
      const { handX, handY } = place();
      const next = Math.atan2(clientY - handY, clientX - handX);
      angle = Math.min(-0.2, Math.max(-1.35, next));
    }

    function throwStar() {
      if (star) return;
      const { handX, handY } = place();
      const speed = 8.4;
      star = {
        x: handX + Math.cos(angle) * 86,
        y: handY + Math.sin(angle) * 86,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      };
    }

    function onMove(event: PointerEvent) {
      aimAt(event.clientX, event.clientY);
    }

    function onDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, input, textarea")) return;
      aimAt(event.clientX, event.clientY);
      throwStar();
    }

    function drawStar(x: number, y: number) {
      draw.save();
      draw.translate(x, y);
      draw.rotate(frame * 0.35);
      draw.fillStyle = INK;
      draw.beginPath();
      draw.moveTo(0, -7);
      draw.lineTo(2, -2);
      draw.lineTo(7, 0);
      draw.lineTo(2, 2);
      draw.lineTo(0, 7);
      draw.lineTo(-2, 2);
      draw.lineTo(-7, 0);
      draw.lineTo(-2, -2);
      draw.closePath();
      draw.fill();
      draw.restore();
    }

    function tick() {
      frame += 1;
      const spot = place();
      const cardW = 268;
      const cardH = 86;

      spawnIn -= 1;
      if (spawnIn <= 0 && live.length < 3) {
        const line = LINES[Math.floor(Math.random() * LINES.length)];
        const column = live.length % 3;
        const x = Math.min(width - cardW - 24, width * (0.4 + column * 0.18));
        live.push({
          id: nextId,
          ...line,
          face: FACES[nextId % FACES.length],
          x,
          y: 16 + column * 108,
          vy: 0.22 + column * 0.05,
        });
        nextId += 1;
        spawnIn = 80 + Math.random() * 50;
        setCards(live.slice());
      }

      for (const card of live) card.y += card.vy;
      let left = false;
      for (let index = live.length - 1; index >= 0; index -= 1) {
        if (live[index].y > spot.floor) {
          live.splice(index, 1);
          left = true;
        }
      }
      if (left) setCards(live.slice());

      if (star) {
        star.vy += 0.16;
        star.x += star.vx;
        star.y += star.vy;
        for (let index = live.length - 1; index >= 0; index -= 1) {
          const card = live[index];
          if (star.x > card.x && star.x < card.x + cardW && star.y > card.y && star.y < card.y + cardH) {
            live.splice(index, 1);
            hits += 1;
            star = null;
            setCards(live.slice());
            break;
          }
        }
        if (star && (star.x > width + 20 || star.y > spot.floor + 20 || star.x < -20)) star = null;
      }

      for (const card of live) {
        const node = nodes.current.get(card.id);
        if (node) node.style.transform = `translate(${card.x}px, ${card.y}px)`;
      }

      draw.clearRect(0, 0, width, height);
      paintNinja(spot.x, spot.y, spot.scale);

      draw.save();
      draw.translate(spot.handX, spot.handY);
      draw.rotate(angle);
      draw.strokeStyle = AIM;
      draw.lineWidth = 7;
      draw.lineCap = "round";
      draw.beginPath();
      draw.moveTo(6, 0);
      draw.lineTo(78, 0);
      draw.stroke();
      draw.fillStyle = AIM;
      draw.beginPath();
      draw.moveTo(70, -9);
      draw.lineTo(92, 0);
      draw.lineTo(70, 9);
      draw.closePath();
      draw.fill();
      draw.restore();

      const speed = 8.4;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      draw.fillStyle = "#8a847b";
      for (let step = 1; step <= 11; step += 1) {
        const t = step * 3.2;
        const x = spot.handX + vx * t;
        const y = spot.handY + vy * t + 0.5 * 0.16 * t * t;
        if (y > spot.floor) break;
        draw.beginPath();
        draw.arc(x, y, 2.3, 0, Math.PI * 2);
        draw.fill();
      }

      if (star) drawStar(star.x, star.y);

      if (hits > 0) {
        draw.fillStyle = GREEN;
        draw.font = "600 13px Inter, sans-serif";
        draw.fillText(hits === 1 ? "1 down" : `${hits} down`, spot.x, spot.y + NINJA.length * spot.scale + 18);
      }

      raf = requestAnimationFrame(tick);
    }

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <>
      <div className="login-cards" aria-hidden="true">
        {cards.map((card) => (
          <article
            key={card.id}
            className="login-card"
            ref={(node) => {
              if (node) nodes.current.set(card.id, node);
              else nodes.current.delete(card.id);
            }}
            style={{ transform: `translate(${card.x}px, ${card.y}px)` }}
          >
            <span className="login-face" style={{ background: card.face }} />
            <div>
              <header>
                <strong>{card.name}</strong>
                <span>{card.ago}</span>
              </header>
              <p>{card.body}</p>
              <footer>
                <span>↑</span>
                <span>{card.votes}</span>
                <span>↓</span>
                <span>Reply</span>
                <span>Share</span>
              </footer>
            </div>
          </article>
        ))}
      </div>
      <canvas ref={canvasRef} className="login-game" aria-hidden="true" />
    </>
  );
}
