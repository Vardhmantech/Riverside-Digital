/**
 * Floating placement for decorative page companions (contact eyes, audit robot).
 *
 * The element is fixed to the viewport and rides along while the page
 * scrolls. It measures every line of text, link, button, field, image and
 * card, plus any fixed art it is told to avoid (e.g. the zebrafant), and
 * moves to the nearest clear spot — right edge preferred, as large as
 * possible — staying put while its spot remains clear. Long moves fade out
 * and in so it never slides across content. Optionally it docks in the empty
 * middle of the sticky header; otherwise it fades out when nothing is clear.
 *
 * CSS contract: the root gets `is-shown` (visible), `no-glide` (instant move)
 * and `is-docked`; it is positioned with `transform: translate3d(x, y, 0)`.
 */
type Box = { x1: number; y1: number; x2: number; y2: number };
type Spot = { x: number; y: number; s: number; docked?: boolean };

export type FloatOptions = {
  /** Selector matching the floating root (its own text/transitions are ignored). */
  own: string;
  /** Preferred size unit at full scale for a viewport width. */
  base: (W: number) => number;
  /** Footprint (px) for a size unit. */
  box: (s: number) => { w: number; h: number };
  /** Smallest size unit allowed. */
  min: number;
  /** Apply a size unit to the root (e.g. a CSS variable). */
  setSize: (s: number) => void;
  /** Extra transform after the translate, e.g. "rotate(-4deg)". */
  tilt?: string;
  /** Fixed/background art to keep clear of (viewport-positioned). */
  avoidFixed?: string;
  /** Allow docking in the sticky header's empty middle. */
  dock?: boolean;
  /** Footprint while docked (defaults to `box`) and the smallest docked size. */
  dockBox?: (s: number) => { w: number; h: number };
  dockMin?: number;
};

const PAD = 12;
const SKIP = ".zf-header, .zf-scene, .zf-page__backdrop, .zf-page__fade, .zf-menu";
const SOLID = "img, svg, input, select, textarea, button, a, video, iframe, canvas, [role='img']";
// Cards and panels count as whole blocks: nothing sits on their edges either.
const BLOCKS = ".card, .zf-panel, .zf-fact, .step, .zf-facts, .zf-contact-formcard, .zf-audit-formcard, .zf-footer__inner > *";

function collect(skip: string): Box[] {
  const out: Box[] = [];
  const sx = window.scrollX, sy = window.scrollY;
  const push = (r: DOMRect) => {
    if (r.width > 0 && r.height > 0) out.push({ x1: r.left + sx, y1: r.top + sy, x2: r.right + sx, y2: r.bottom + sy });
  };
  const range = document.createRange();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim() || n.parentElement?.closest(skip)) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) push(r);
  }
  document.body.querySelectorAll(`${SOLID}, ${BLOCKS}`).forEach((el) => {
    if (!el.closest(skip)) push(el.getBoundingClientRect());
  });
  return out;
}

export function startFloating(root: HTMLElement, o: FloatOptions): () => void {
  const skip = `${SKIP}, ${o.own}`;
  let boxes: Box[] = [];
  let pos: Spot | null = null;
  let shown = false;
  let hopToken = 0;
  let last = 0;
  let trailing = 0;

  const setPos = (p: Spot) => {
    root.classList.toggle("is-docked", !!p.docked);
    o.setSize(p.s);
    root.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)${o.tilt ? ` ${o.tilt}` : ""}`;
    pos = p;
  };

  const place = () => {
    last = performance.now();
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;
    const header = document.querySelector(".zf-header")?.getBoundingClientRect();
    const top = Math.max(header ? header.bottom : 0, 0) + 10;
    const sy = window.scrollY, sx = window.scrollX;
    const near: Box[] = boxes
      .map((b) => ({ x1: b.x1 - sx, y1: b.y1 - sy, x2: b.x2 - sx, y2: b.y2 - sy }))
      .filter((b) => b.y2 > top - PAD && b.y1 < H + PAD);
    if (o.avoidFixed) {
      document.querySelectorAll(o.avoidFixed).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) near.push({ x1: r.left, y1: r.top, x2: r.right, y2: r.bottom });
      });
    }

    const base = o.base(W);
    const clear = (x: number, y: number, s: number) => {
      const { w, h } = o.box(s);
      if (x < 8 || y < top || x + w > W - 8 || y + h > H - 10) return false;
      return !near.some((b) => b.x1 < x + w + PAD && b.x2 > x - PAD && b.y1 < y + h + PAD && b.y2 > y - PAD);
    };
    const pref = pos ?? { x: W - o.box(base).w - Math.max(24, W * 0.04), y: H * 0.38, s: base };

    const search = (scales: number[], reach: number): Spot | null => {
      const minS = Math.max(o.min, base * Math.min(...scales));
      // Stay put while the current spot is still clear (no jitter on scroll).
      if (pos && !pos.docked && pos.s >= minS - 0.5 && clear(pos.x, pos.y, pos.s)) return pos;
      // Rank spots: near where it is, hugging the right edge, as large as possible.
      const cands: { x: number; y: number; s: number; c: number }[] = [];
      for (const k of scales) {
        const s = Math.max(o.min, base * k);
        const { w, h } = o.box(s);
        const step = Math.max(20, Math.min(w, h) * 0.25);
        for (let x = W - w - 16; x >= 8; x -= step) {
          for (let y = top; y <= H - h - 10; y += step) {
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

    const dock = (): Spot | null => {
      if (!o.dock || !header) return null;
      const brand = document.querySelector(".zf-header .zf-brand")?.getBoundingClientRect();
      if (!brand) return null;
      const rights = Array.from(document.querySelectorAll(".zf-header .zf-nav a, .zf-header .zf-menu-btn, .zf-header__inner > .zf-btn"))
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.left > brand.right)
        .map((r) => r.left);
      const end = rights.length ? Math.min(...rights) : W - 16;
      const dbox = o.dockBox ?? o.box;
      const s = Math.min(base * 0.62, (header.height * 0.65) / dbox(1).h);
      const { w, h } = dbox(s);
      if (s < (o.dockMin ?? o.min * 0.8) || end - brand.right < w + PAD * 2) return null;
      return { x: Math.round(brand.right + (end - brand.right - w) / 2), y: Math.round(header.top + (header.height - h) / 2), s: Math.round(s), docked: true };
    };

    // Full-size spot nearby, then anywhere; then the header dock; then smaller.
    apply(search([1, 0.82], Math.max(W, H) * 0.45) ?? search([1, 0.82], Infinity) ?? dock() ?? search([0.66, 0.52, 0.4], Infinity));
  };

  const apply = (p: Spot | null) => {
    const token = ++hopToken;
    if (!p) {
      root.classList.remove("is-shown");
      shown = false;
      return;
    }
    const far = !pos || !shown || Math.hypot(p.x - pos.x, p.y - pos.y) > 160 || !!p.docked !== !!pos.docked;
    if (!far) { setPos(p); return; }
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
    const wait = 120 - (performance.now() - last);
    if (wait <= 0) { requestAnimationFrame(place); return; }
    window.clearTimeout(trailing);
    trailing = window.setTimeout(() => requestAnimationFrame(place), wait);
  };
  const refresh = () => { boxes = collect(skip); schedule(); };
  // Re-measuring walks every text node, so it never runs mid-scroll: only once
  // scrolling pauses (when the browser is idle), after reveals, and on resize.
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  const idle = (fn: () => void) => (ric ? ric(fn, { timeout: 400 }) : window.setTimeout(fn, 60));
  let scrollEnd = 0;
  const onScroll = () => {
    schedule();
    window.clearTimeout(scrollEnd);
    scrollEnd = window.setTimeout(() => idle(refresh), 180);
  };
  let settleTimer = 0;
  const onSettle = (e: Event) => {
    if ((e.target as Element | null)?.closest?.(o.own)) return; // our own animations
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => idle(refresh), 160);
  };

  refresh();
  const timers = [600, 1400, 2600, 4500].map((t) => window.setTimeout(refresh, t));
  let roTimer = 0;
  const ro = new ResizeObserver(() => { window.clearTimeout(roTimer); roTimer = window.setTimeout(refresh, 180); });
  ro.observe(document.body);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", refresh);
  document.addEventListener("transitionend", onSettle, true);
  document.addEventListener("animationend", onSettle, true);
  document.fonts?.ready.then(refresh);

  return () => {
    timers.forEach((t) => window.clearTimeout(t));
    window.clearTimeout(trailing);
    window.clearTimeout(roTimer);
    window.clearTimeout(settleTimer);
    ro.disconnect();
    window.clearTimeout(scrollEnd);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", refresh);
    document.removeEventListener("transitionend", onSettle, true);
    document.removeEventListener("animationend", onSettle, true);
  };
}
