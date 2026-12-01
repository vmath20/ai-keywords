"use client";

import { useEffect, useRef } from "react";

const TITLES = [
  "What VM are you using?",
  "Anyone self-hosting?",
  "Cheap cloud server?",
  "Which agent host?",
  "Is this worth it?",
  "Where do you run this?",
];

const STAND = [
  "..hhhhhhhh..",
  ".hhhhhhhhhh.",
  ".hhsssssshh.",
  ".hhs.hhs.hh.",
  ".hhsssssshh.",
  "..hhhhhhhh..",
  ".gghhhhhhgg.",
  "ggghhhhhhggg",
  ".gghhhhhhgg.",
  "..hh....hh..",
  "..hh....hh..",
  ".hhh....hhh.",
];

const STEP = [
  "..hhhhhhhh..",
  ".hhhhhhhhhh.",
  ".hhsssssshh.",
  ".hhs.hhs.hh.",
  ".hhsssssshh.",
  "..hhhhhhhh..",
  ".gghhhhhhgg.",
  "ggghhhhhhggg",
  ".gghhhhhhgg.",
  "...hh..hh...",
  "..hh....hh..",
  ".hh......hh.",
];

const STAR = ["..#..", ".###.", "#####", ".###.", "..#.."];

const INK = "#1c1917";
const CREAM = "#fffdf8";
const GREEN = "#1f6b4a";
type Post = { x: number; y: number; vy: number; title: string; w: number; h: number };
type Shot = { x: number; y: number };

export function PostGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const surface: HTMLCanvasElement = canvas;
    const pen: CanvasRenderingContext2D = ctx;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let ninjaX = 0;
    let entered = reduce;
    let frame = 0;
    let cool = 0;
    let hits = 0;
    let spawn = 0;
    let pointer = 0;
    const posts: Post[] = [];
    const shots: Shot[] = [];
    let raf = 0;

    const colors: Record<string, string> = { h: INK, s: CREAM, g: GREEN, "#": INK };

    function field() {
      const left = width < 860 ? 16 : width * 0.56;
      const ground = Math.max(150, Math.min(height * 0.42, height - 300));
      return { left, right: width - 28, ground };
    }

    function resize() {
      const rect = surface.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      surface.width = Math.floor(width * dpr);
      surface.height = Math.floor(height * dpr);
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pointer = field().left + 24;
      if (!entered) ninjaX = width + 40;
    }

    function paint(rows: string[], x: number, y: number, scale: number) {
      rows.forEach((row, iy) => {
        for (let ix = 0; ix < row.length; ix += 1) {
          const color = colors[row[ix]];
          if (!color) continue;
          pen.fillStyle = color;
          pen.fillRect(Math.round(x + ix * scale), Math.round(y + iy * scale), scale, scale);
        }
      });
    }

    function throwStar(x: number) {
      if (cool > 0 || !entered) return;
      shots.push({ x: x + 16, y: field().ground - 78 });
      cool = 16;
    }

    function onMove(event: PointerEvent) {
      pointer = event.clientX;
    }

    function onDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("a, button, input, textarea")) return;
      throwStar(ninjaX);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") pointer -= 48;
      if (event.key === "ArrowRight") pointer += 48;
      if (event.key === " " || event.key === "ArrowUp") {
        event.preventDefault();
        throwStar(ninjaX);
      }
    }

    function tick() {
      frame += 1;
      cool = Math.max(0, cool - 1);
      const bounds = field();
      const scale = width < 860 ? 2 : 3;
      const body = STAND[0].length * scale;
      const ninjaY = bounds.ground - STAND.length * scale;

      const home = (bounds.left + bounds.right) / 2 - body / 2;
      if (!entered) {
        ninjaX -= 4.5;
        if (ninjaX <= home) {
          ninjaX = home;
          pointer = home + body / 2;
          entered = true;
          spawn = 12;
        }
      } else {
        const aim = Math.min(bounds.right - body, Math.max(bounds.left, pointer - body / 2));
        ninjaX += (aim - ninjaX) * 0.16;
        spawn -= 1;
        if (spawn <= 0 && posts.length < 4) {
          const w = 156;
          posts.push({
            x: bounds.left + Math.random() * Math.max(8, bounds.right - bounds.left - w),
            y: -36,
            vy: 0.65 + Math.random() * 0.7,
            title: TITLES[Math.floor(Math.random() * TITLES.length)],
            w,
            h: 34,
          });
          spawn = 70 + Math.random() * 40;
        }
      }

      for (const shot of shots) shot.y -= 7;
      for (const post of posts) post.y += post.vy;

      for (let s = shots.length - 1; s >= 0; s -= 1) {
        const shot = shots[s];
        let hit = false;
        for (let p = posts.length - 1; p >= 0; p -= 1) {
          const post = posts[p];
          if (shot.x < post.x + post.w && shot.x + 15 > post.x && shot.y < post.y + post.h && shot.y + 15 > post.y) {
            posts.splice(p, 1);
            hits += 1;
            hit = true;
            break;
          }
        }
        if (hit || shot.y < -20) shots.splice(s, 1);
      }
      for (let p = posts.length - 1; p >= 0; p -= 1) {
        if (posts[p].y > bounds.ground - 8) posts.splice(p, 1);
      }

      pen.clearRect(0, 0, width, height);
      for (const post of posts) {
        pen.fillStyle = CREAM;
        pen.strokeStyle = INK;
        pen.lineWidth = 1;
        pen.fillRect(post.x, post.y, post.w, post.h);
        pen.strokeRect(post.x + 0.5, post.y + 0.5, post.w - 1, post.h - 1);
        pen.fillStyle = "#6b645b";
        pen.font = "600 10px Inter, sans-serif";
        pen.fillText("POST", post.x + 8, post.y + 12);
        pen.fillStyle = INK;
        pen.font = "560 13px Inter, sans-serif";
        pen.fillText(post.title, post.x + 8, post.y + 26);
      }
      for (const shot of shots) paint(STAR, shot.x, shot.y, 3);
      paint(frame % 16 < 8 ? STAND : STEP, ninjaX, ninjaY, scale);
      if (entered) {
        pen.fillStyle = GREEN;
        pen.font = "600 13px Inter, sans-serif";
        pen.fillText(hits === 1 ? "1 down" : `${hits} down`, ninjaX, ninjaY + STAND.length * scale + 16);
      }
      raf = requestAnimationFrame(tick);
    }

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return <canvas ref={canvasRef} className="login-game" aria-hidden="true" />;
}
