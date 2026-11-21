"use client";

import { useEffect, useRef, useState } from "react";
import { startFloating } from "./floatPlacement";

/**
 * A pair of eyes that watch the visitor. Pupils follow the pointer (mouse or
 * finger), glance with scrolling, and blink now and then.
 *
 * `floating`: the pair rides along with the page and keeps to empty space,
 * docking in the header when the page has none (see floatPlacement.ts).
 * Decorative; still under reduced motion.
 */
export function WatchingEyes({ className = "", floating = false }: { className?: string; floating?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Pupils + blink.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const eyes = Array.from(root.querySelectorAll<HTMLElement>(".zf-eye"));
    const pupils = eyes.map((e) => e.querySelector<HTMLElement>(".zf-eye__iris")!);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => media.matches || document.documentElement.classList.contains("zf-reduced");

    let pointer: { x: number; y: number } | null = null;
    let glance = 0;
    let lastY = window.scrollY;
    let glanceTimer = 0;
    const cur = eyes.map(() => ({ x: 0, y: 0 }));
    let raf = 0;

    const target = (eye: HTMLElement) => {
      const r = eye.getBoundingClientRect();
      const reach = r.width * 0.2;
      if (pointer) {
        const dx = pointer.x - (r.left + r.width / 2);
        const dy = pointer.y - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / (r.width * 3));
        return { x: (dx / d) * reach * k, y: (dy / d) * reach * k + glance * reach * 0.35 };
      }
      return { x: 0, y: glance * reach };
    };
    const tick = () => {
      raf = 0;
      let moving = false;
      eyes.forEach((eye, i) => {
        const t = still() ? { x: 0, y: 0 } : target(eye);
        const c = cur[i];
        c.x += (t.x - c.x) * 0.18;
        c.y += (t.y - c.y) * 0.18;
        if (Math.abs(t.x - c.x) > 0.1 || Math.abs(t.y - c.y) > 0.1) moving = true;
        pupils[i].style.transform = `translate(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px)`;
      });
      if (moving) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onPointer = (e: PointerEvent) => { pointer = { x: e.clientX, y: e.clientY }; kick(); };
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) glance = y > lastY ? 1 : -1;
      lastY = y;
      window.clearTimeout(glanceTimer);
      glanceTimer = window.setTimeout(() => { glance = 0; kick(); }, 650);
      kick();
    };
    const onLeave = () => { pointer = null; kick(); };

    let blinkTimer = 0;
    const blink = () => {
      if (!still()) {
        root.classList.add("is-blinking");
        window.setTimeout(() => root.classList.remove("is-blinking"), 160);
      }
      blinkTimer = window.setTimeout(blink, 2800 + Math.random() * 3200);
    };
    blinkTimer = window.setTimeout(blink, 2200);

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(glanceTimer);
      window.clearTimeout(blinkTimer);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Floating placement: stay in clear space while the page scrolls.
  useEffect(() => {
    const root = rootRef.current;
    if (!floating || !root) return;
    return startFloating(root, {
      own: ".zf-eyes",
      base: (W) => Math.min(Math.max(56, W * 0.06), 92),
      box: (s) => ({ w: s * 2.16, h: s * 1.12 }),
      min: 26,
      setSize: (s) => root.style.setProperty("--eye", `${s}px`),
      tilt: "rotate(-4deg)",
      avoidFixed: ".zf-scene__mascot .zf-mascot__turn",
      dock: true,
    });
  }, [floating]);

  // Glasses: a new frame every few seconds.
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const t = window.setInterval(() => {
      if (!media.matches && !document.documentElement.classList.contains("zf-reduced")) setFrame((f) => (f + 1) % FRAMES.length);
    }, 3600);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div ref={rootRef} className={`zf-eyes${floating ? " zf-eyes--float" : ""} ${className}`} aria-hidden="true">
      {[0, 1].map((i) => (
        <span className="zf-eye" key={i}>
          <span className="zf-eye__ball">
            <span className="zf-eye__iris">
              <span className="zf-eye__pupil" />
            </span>
            <span className="zf-eye__lid" />
          </span>
        </span>
      ))}
      <svg key={frame} className={`zf-glasses zf-glasses--${FRAMES[frame]}`} viewBox="0 0 216 100" focusable="false">
        {GLASSES[FRAMES[frame]]}
      </svg>
    </div>
  );
}

/* Eyeglass frames drawn over both eyes (viewBox 216×100; eyes centred at x 50 and 166). */
const FRAMES = ["round", "tortoise", "wayfarer", "cateye", "aviator"] as const;
const GLASSES: Record<(typeof FRAMES)[number], JSX.Element> = {
  round: (
    <g fill="none" stroke="#d8a64a" strokeWidth="4">
      <circle cx="50" cy="52" r="40" />
      <circle cx="166" cy="52" r="40" />
      <path d="M90 48 Q108 38 126 48" />
      <path d="M10 46 L0 40 M206 46 L216 40" />
    </g>
  ),
  tortoise: (
    <g fill="rgba(120,70,30,.06)" stroke="#6b3a1c" strokeWidth="8">
      <rect x="8" y="16" width="84" height="70" rx="20" />
      <rect x="124" y="16" width="84" height="70" rx="20" />
      <path d="M92 44 Q108 34 124 44" fill="none" strokeWidth="6" />
    </g>
  ),
  wayfarer: (
    <g fill="rgba(10,10,14,.05)" stroke="#111" strokeWidth="9" strokeLinejoin="round">
      <path d="M6 18 L96 18 L88 76 Q50 92 14 76 Z" />
      <path d="M120 18 L210 18 L202 76 Q166 92 128 76 Z" />
      <path d="M96 30 L120 30" fill="none" strokeWidth="7" />
    </g>
  ),
  cateye: (
    <g fill="rgba(200,40,60,.05)" stroke="#c0283c" strokeWidth="7" strokeLinejoin="round">
      <path d="M4 20 Q50 30 94 26 Q92 78 50 84 Q12 80 8 46 Z" />
      <path d="M212 20 Q166 30 122 26 Q124 78 166 84 Q204 80 208 46 Z" />
      <path d="M94 38 Q108 30 122 38" fill="none" strokeWidth="5" />
    </g>
  ),
  aviator: (
    <g fill="rgba(60,90,120,.12)" stroke="#b9bcc2" strokeWidth="4">
      <path d="M8 26 Q50 14 94 24 Q96 70 60 86 Q16 90 10 54 Z" />
      <path d="M208 26 Q166 14 122 24 Q120 70 156 86 Q200 90 206 54 Z" />
      <path d="M94 26 Q108 20 122 26 M90 16 Q108 10 126 16" fill="none" />
    </g>
  ),
};
