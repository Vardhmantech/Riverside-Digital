"use client";

import { useEffect, useRef } from "react";

type Box = { x1: number; y1: number; x2: number; y2: number };

const PAD = 12; // clearance kept around every element
const SKIP = ".zf-eyes, .zf-header, .zf-scene, .zf-page__backdrop, .zf-page__fade, .zf-menu";
const SOLID = "img, svg, input, select, textarea, button, a, video, iframe, canvas, [role='img']";
// Cards and panels count as whole blocks: the eyes never sit on their edges either.
const BLOCKS = ".card, .zf-panel, .zf-fact, .step, .zf-facts, .zf-contact-formcard, .zf-footer__inner > *";

/** Every line of text and every image/control on the page, in page coordinates. */
function collect(): Box[] {
  const out: Box[] = [];
  const sx = window.scrollX, sy = window.scrollY;
  const push = (r: DOMRect) => {
    if (r.width > 0 && r.height > 0) out.push({ x1: r.left + sx, y1: r.top + sy, x2: r.right + sx, y2: r.bottom + sy });
  };
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim() || n.parentElement?.closest(SKIP)) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) push(r);
  }
  document.body.querySelectorAll(`${SOLID}, ${BLOCKS}`).forEach((el) => {
    if (!el.closest(SKIP)) push(el.getBoundingClientRect());
  });
  return out;
}

/**
 * A pair of eyes that watch the visitor. Pupils follow the pointer (mouse or
 * finger), glance with scrolling, and blink now and then.
 *
 * `floating`: the pair rides along with the page (fixed to the viewport) and
 * keeps itself in empty space — it measures every line of text, link,
 * button, field and image and moves to the nearest clear spot (right side
 * preferred), shrinking a little if space is tight and fading out when
 * there is no clear spot at all. Decorative; still under reduced motion.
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
    let boxes: Box[] = [];
    let collectedAt = 0;
    let pos: { x: number; y: number; s: number } | null = null;
    let shown = false;
    let hopToken = 0;
    let last = 0;
    let trailing = 0;

    const setPos = (p: { x: number; y: number; s: number; docked?: boolean }) => {
      root.classList.toggle("is-docked", !!p.docked);
      root.style.setProperty("--eye", `${p.s}px`);
      root.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(-4deg)`;
      pos = p;
    };

    const place = () => {
      last = performance.now();
      // Reveals and late layout shift things; re-measure if the cache is stale.
      if (last - collectedAt > 350) { boxes = collect(); collectedAt = last; }
      const W = document.documentElement.clientWidth;
      const H = window.innerHeight;
      const header = document.querySelector(".zf-header")?.getBoundingClientRect();
      const top = Math.max(header ? header.bottom : 0, 0) + 10;
      const sy = window.scrollY, sx = window.scrollX;
      const near = boxes
        .map((b) => ({ x1: b.x1 - sx, y1: b.y1 - sy, x2: b.x2 - sx, y2: b.y2 - sy }))
        .filter((b) => b.y2 > top - PAD && b.y1 < H + PAD);

      const base = Math.min(Math.max(56, W * 0.06), 92);
      const clear = (x: number, y: number, s: number) => {
        const w = s * 2.16, h = s * 1.12;
        if (x < 8 || y < top || x + w > W - 8 || y + h > H - 10) return false;
        return !near.some((o) => o.x1 < x + w + PAD && o.x2 > x - PAD && o.y1 < y + h + PAD && o.y2 > y - PAD);
      };
      const pref = pos ?? { x: W - base * 2.16 - Math.max(24, W * 0.04), y: H * 0.38, s: base };

      const search = (scales: number[], reach: number) => {
        // Stay put while the current spot is still clear (no jitter on scroll).
        const minS = Math.max(26, base * Math.min(...scales));
        if (pos && !root.classList.contains("is-docked") && pos.s >= minS - 0.5 && clear(pos.x, pos.y, pos.s)) return pos;
        // Rank every spot: close to where the eyes are, hugging the right edge, as large as possible.
        const cands: { x: number; y: number; s: number; c: number }[] = [];
        for (const k of scales) {
          const s = Math.max(26, base * k);
          const w = s * 2.16;
          const step = Math.max(20, s * 0.5);
          for (let x = W - w - 16; x >= 8; x -= step) {
            for (let y = top; y <= H - s * 1.12 - 10; y += step) {
              const d = Math.hypot(x - pref.x, (y - pref.y) * 1.2);
              if (d > reach) continue;
              cands.push({ x, y, s, c: d * 0.6 + (W - x - w) * 0.5 + (1 - k) * 260 });
            }
          }
        }
        cands.sort((a, b) => a.c - b.c);
        const hit = cands.find((c) => clear(c.x, c.y, c.s));
        return hit ? { x: Math.round(hit.x), y: Math.round(hit.y), s: Math.round(hit.s) } : null;
      };
      // Header dock: the empty stretch of the sticky header between the logo and
      // the nav/menu — used when the page has no clear spot big enough.
      const dock = () => {
        const brand = document.querySelector(".zf-header .zf-brand")?.getBoundingClientRect();
        if (!header || !brand) return null;
        const rights = Array.from(document.querySelectorAll(".zf-header .zf-nav a, .zf-header .zf-menu-btn, .zf-header__inner > .zf-btn"))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.left > brand.right)
          .map((r) => r.left);
        const end = rights.length ? Math.min(...rights) : W - 16;
        const s = Math.min(base * 0.62, header.height * 0.58);
        const w = s * 2.16;
        if (s < 22 || end - brand.right < w + PAD * 2) return null;
        return { x: Math.round(brand.right + (end - brand.right - w) / 2), y: Math.round(header.top + (header.height - s * 1.12) / 2), s: Math.round(s), docked: true };
      };
      // Full-size spot nearby, then anywhere; otherwise the header dock beats a tiny spot.
      const next = search([1, 0.82], Math.max(W, H) * 0.45) ?? search([1, 0.82], Infinity) ?? dock() ?? search([0.66, 0.52, 0.4], Infinity);
      apply(next);
    };

    const apply = (p: { x: number; y: number; s: number; docked?: boolean } | null) => {
      const token = ++hopToken;
      if (!p) {
        root.classList.remove("is-shown");
        shown = false;
        return;
      }
      const far = !pos || !shown || Math.hypot(p.x - pos.x, p.y - pos.y) > 160 || !!p.docked !== root.classList.contains("is-docked");
      if (!far) {
        setPos(p);
        return;
      }
      // Long moves fade out and in, so the pair never slides across text.
      root.classList.remove("is-shown");
      window.setTimeout(() => {
        if (token !== hopToken) return;
        root.classList.add("no-glide");
        setPos(p);
        void root.offsetWidth;
        root.classList.remove("no-glide");
        root.classList.add("is-shown");
        shown = true;
      }, shown ? 200 : 0);
    };

    const schedule = () => {
      const wait = 90 - (performance.now() - last);
      if (wait <= 0) { requestAnimationFrame(place); return; }
      window.clearTimeout(trailing);
      trailing = window.setTimeout(() => requestAnimationFrame(place), wait);
    };
    const refresh = () => { boxes = collect(); collectedAt = performance.now(); schedule(); };
    let settleTimer = 0;
    const onSettle = (e: Event) => {
      if ((e.target as Element | null)?.closest?.(".zf-eyes")) return; // our own blinks/glides
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(refresh, 120);
    };

    refresh();
    const timers = [600, 1400, 2600, 4500].map((t) => window.setTimeout(refresh, t));
    let roTimer = 0;
    const ro = new ResizeObserver(() => { window.clearTimeout(roTimer); roTimer = window.setTimeout(refresh, 180); });
    ro.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", refresh);
    document.addEventListener("transitionend", onSettle, true);
    document.addEventListener("animationend", onSettle, true);
    document.fonts?.ready.then(refresh);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(trailing);
      window.clearTimeout(roTimer);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", refresh);
      document.removeEventListener("transitionend", onSettle, true);
      document.removeEventListener("animationend", onSettle, true);
      window.clearTimeout(settleTimer);
    };
  }, [floating]);

  return (
    <div ref={rootRef} className={`zf-eyes${floating ? " zf-eyes--float" : ""} ${className}`} aria-hidden="true">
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
