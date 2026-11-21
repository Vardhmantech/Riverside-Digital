"use client";

import { useEffect, useRef, useState } from "react";
import { startFloating } from "./floatPlacement";

const LINES = ["Hi, I'm your AI auditor.", "Drop in your website…", "…I'll score it in 60 seconds.", "This is your free AI audit."];

/**
 * The audit page's robot: a visor face with a scanning beam, eyes that follow
 * the pointer, a waving arm, a chest of five live score bars (the five audit
 * dimensions) and a speech bubble introducing the audit. Decorative.
 *
 * `floating`: rides along with the page in empty space, keeping clear of all
 * content and the zebrafant (see floatPlacement.ts).
 */
export function AuditBot({ className = "", floating = false }: { className?: string; floating?: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const [line, setLine] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const eyes = eyesRef.current;
    if (!root || !eyes) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => media.matches || document.documentElement.classList.contains("zf-reduced");

    let raf = 0;
    let p: { x: number; y: number } | null = null;
    const cur = { x: 0, y: 0 };
    const tick = () => {
      raf = 0;
      const r = root.querySelector("svg")!.getBoundingClientRect();
      let tx = 0, ty = 0;
      if (p && !still()) {
        const dx = p.x - (r.left + r.width / 2), dy = p.y - (r.top + r.height * 0.36);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 260);
        tx = (dx / d) * 7 * k;
        ty = (dy / d) * 4 * k;
      }
      cur.x += (tx - cur.x) * 0.2;
      cur.y += (ty - cur.y) * 0.2;
      eyes.setAttribute("transform", `translate(${cur.x.toFixed(2)} ${cur.y.toFixed(2)})`);
      if (Math.abs(tx - cur.x) > 0.05 || Math.abs(ty - cur.y) > 0.05) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onPointer = (e: PointerEvent) => { p = { x: e.clientX, y: e.clientY }; kick(); };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("scroll", kick, { passive: true });

    const talk = window.setInterval(() => {
      if (!still()) setLine((l) => (l + 1) % LINES.length);
    }, 2600);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(talk);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", kick);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!floating || !root) return;
    // Bubble is a fixed 76px tall (+8 gap) while floating, so the footprint is exact.
    return startFloating(root, {
      own: ".zf-bot",
      base: (W) => Math.min(Math.max(150, W * 0.14), 210),
      box: (s) => ({ w: s, h: s * (262 / 220) + 84 }),
      min: 140,
      setSize: (s) => root.style.setProperty("--bot", `${s}px`),
      avoidFixed: ".zf-scene__mascot .zf-mascot__turn",
      // No room on the page (phones): a mini robot, bubble hidden, in the header gap.
      dock: true,
      dockBox: (s) => ({ w: s, h: s * (262 / 220) }),
      dockMin: 24,
    });
  }, [floating]);

  return (
    <div ref={rootRef} className={`zf-bot${floating ? " zf-bot--float" : ""} ${className}`} aria-hidden="true">
      <p className="zf-bot__bubble" key={line}>
        <span className="zf-bot__tag">AI audit</span>
        {LINES[line]}
      </p>
      <svg className="zf-bot__svg" viewBox="0 0 220 262" focusable="false">
        <defs>
          <linearGradient id="zfBotShell" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbf6ea" />
            <stop offset="1" stopColor="#d9cbb0" />
          </linearGradient>
          <radialGradient id="zfBotGlow">
            <stop offset="0" stopColor="#ffd38a" />
            <stop offset="1" stopColor="#e8a24c" />
          </radialGradient>
          <clipPath id="zfBotVisor">
            <rect x="56" y="62" width="108" height="62" rx="24" />
          </clipPath>
        </defs>

        <ellipse className="zf-bot__shadow" cx="110" cy="252" rx="62" ry="7" />

        <g className="zf-bot__body">
          {/* antenna */}
          <line x1="110" y1="42" x2="110" y2="20" stroke="#2a2018" strokeWidth="4" strokeLinecap="round" />
          <circle className="zf-bot__bulb" cx="110" cy="15" r="7" fill="url(#zfBotGlow)" />

          {/* ears */}
          <rect x="27" y="78" width="16" height="32" rx="7" fill="#e3a24c" stroke="#2a2018" strokeWidth="3" />
          <rect x="177" y="78" width="16" height="32" rx="7" fill="#e3a24c" stroke="#2a2018" strokeWidth="3" />

          {/* head + visor */}
          <rect x="40" y="40" width="140" height="104" rx="36" fill="url(#zfBotShell)" stroke="#2a2018" strokeWidth="3" />
          <rect x="56" y="62" width="108" height="62" rx="24" fill="#15110d" />
          <g clipPath="url(#zfBotVisor)">
            <rect className="zf-bot__scan" x="56" y="62" width="108" height="5" fill="#ffc979" />
          </g>
          <g ref={eyesRef}>
            <g className="zf-bot__eyes">
              <rect x="76" y="82" width="22" height="22" rx="11" fill="url(#zfBotGlow)" />
              <rect x="122" y="82" width="22" height="22" rx="11" fill="url(#zfBotGlow)" />
              <circle cx="84" cy="89" r="3.2" fill="#fff8ea" />
              <circle cx="130" cy="89" r="3.2" fill="#fff8ea" />
            </g>
          </g>
          <path d="M100 113 Q110 119 120 113" fill="none" stroke="#e3a24c" strokeWidth="3" strokeLinecap="round" />

          {/* neck + torso */}
          <rect x="96" y="143" width="28" height="12" rx="4" fill="#2a2018" />
          <rect x="58" y="153" width="104" height="82" rx="28" fill="url(#zfBotShell)" stroke="#2a2018" strokeWidth="3" />
          <rect x="76" y="170" width="68" height="44" rx="11" fill="#15110d" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              className="zf-bot__bar"
              style={{ animationDelay: `${i * -0.35}s` }}
              x={84 + i * 11.5}
              y="178"
              width="7"
              height="28"
              rx="3.5"
              fill={i === 2 ? "#ffd38a" : "#e3a24c"}
            />
          ))}

          {/* arms: left waves, right rests */}
          <g className="zf-bot__wave">
            <rect x="24" y="160" width="40" height="15" rx="7.5" fill="url(#zfBotShell)" stroke="#2a2018" strokeWidth="3" />
            <circle cx="22" cy="167.5" r="10" fill="#e3a24c" stroke="#2a2018" strokeWidth="3" />
          </g>
          <rect x="156" y="170" width="16" height="44" rx="8" fill="url(#zfBotShell)" stroke="#2a2018" strokeWidth="3" />
          <circle cx="164" cy="220" r="9" fill="#e3a24c" stroke="#2a2018" strokeWidth="3" />
        </g>
      </svg>
    </div>
  );
}
