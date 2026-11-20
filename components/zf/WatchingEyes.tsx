"use client";

import { useEffect, useRef } from "react";

/**
 * A pair of eyes that watch the visitor: pupils follow the pointer (mouse or
 * finger), glance up/down with scrolling, and blink now and then.
 * Decorative only; holds still under reduced motion (html.zf-reduced or the OS setting).
 */
export function WatchingEyes({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const eyes = Array.from(root.querySelectorAll<HTMLElement>(".zf-eye"));
    const pupils = eyes.map((e) => e.querySelector<HTMLElement>(".zf-eye__iris")!);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => media.matches || document.documentElement.classList.contains("zf-reduced");

    let pointer: { x: number; y: number } | null = null;
    let glance = 0; // -1 up … 1 down, from scrolling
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
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      kick();
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) glance = y > lastY ? 1 : -1;
      lastY = y;
      window.clearTimeout(glanceTimer);
      glanceTimer = window.setTimeout(() => {
        glance = 0;
        kick();
      }, 650);
      kick();
    };
    const onLeave = () => {
      pointer = null;
      kick();
    };

    // Blink every few seconds (both eyes together).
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

  return (
    <div ref={rootRef} className={`zf-eyes ${className}`} aria-hidden="true">
      {[0, 1].map((i) => (
        <span className="zf-eye" key={i}>
          <span className="zf-eye__iris">
            <span className="zf-eye__pupil" />
          </span>
          <span className="zf-eye__lid" />
        </span>
      ))}
    </div>
  );
}
