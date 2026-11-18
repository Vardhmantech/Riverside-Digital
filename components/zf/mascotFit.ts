/**
 * Finds a spot and size for the mascot that keeps it off every line of text,
 * image and control on a slide. Works in viewport pixels on the slide's
 * resting layout (the section's own slide-in transform is subtracted).
 */
export type MascotFit = { left: number; bottom: number; width: number };

type Box = { x1: number; y1: number; x2: number; y2: number };

const RATIO = 0.6; // rig height / width, incl. legs
const PAD = 10;
const MIN_W = 56;
const SOLID = "img,svg,input,select,textarea,button,video,iframe,canvas";

function collect(root: Element, dx: number, dy: number, out: Box[]) {
  const push = (r: DOMRect) => {
    if (r.width > 0 && r.height > 0) out.push({ x1: r.left - dx, y1: r.top - dy, x2: r.right - dx, y2: r.bottom - dy });
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent?.trim()) continue;
    range.selectNodeContents(n);
    for (const r of Array.from(range.getClientRects())) push(r);
  }
  root.querySelectorAll(SOLID).forEach((el) => push(el.getBoundingClientRect()));
}

export function fitMascot(section: HTMLElement | null | undefined, xPct: number, scale: number): MascotFit | null {
  if (!section || typeof window === "undefined") return null;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const phone = window.matchMedia("(max-width: 900px)").matches;
  const rail = document.querySelector(".zf-rail");
  const railTop = rail ? rail.getBoundingClientRect().top : H;

  const boxes: Box[] = [];
  const sec = section.getBoundingClientRect();
  collect(section, sec.left, sec.top, boxes);
  const dots = document.querySelector(".zf-dots");
  if (rail) collect(rail, 0, 0, boxes);
  if (dots) collect(dots, 0, 0, boxes);

  // Phones: the deep rail band already hides whatever scrolls beneath it,
  // so only text above the band counts.
  const clipY = phone ? railTop + (H - railTop) * 0.2 : Infinity;
  const obstacles = boxes
    .filter((b) => b.y1 < clipY && b.y2 > 0 && b.x2 > 0 && b.x1 < W)
    .map((b) => ({ ...b, y2: Math.min(b.y2, clipY) }));

  const base = Math.min(Math.max(200, W * 0.27), 470) * scale * (phone ? 1.45 : 1);
  const pref = phone ? ((18 + xPct * 0.7) / 100) * W : (xPct / 100) * W;
  const bottoms = phone ? [46] : [H * 0.146, H * 0.096, H - railTop + 6].filter((b, i, a) => b >= 0 && a.indexOf(b) === i);

  const clear = (l: number, b: number, w: number) => {
    const h = w * RATIO;
    const x1 = l - w / 2 - PAD, x2 = l + w / 2 + PAD, y1 = H - b - h - PAD, y2 = H - b + PAD;
    return !obstacles.some((o) => o.x1 < x2 && o.x2 > x1 && o.y1 < y2 && o.y2 > y1);
  };

  const search = (scales: number[], reach: number): MascotFit | null => {
    const step = Math.max(12, W * 0.02);
    for (const s of scales) {
      const w = Math.max(MIN_W, base * s);
      const lo = w / 2 + 8, hi = W - w / 2 - 40;
      for (const b of bottoms) {
        for (let k = 0; k * step <= reach; k++) {
          for (const sign of k ? [1, -1] : [1]) {
            const l = pref + sign * k * step;
            if (l < lo || l > hi) continue;
            if (clear(l, b, w)) return { left: Math.round(l), bottom: Math.round(b), width: Math.round(w) };
          }
        }
      }
    }
    return null;
  };

  // Stay near the journey spot at full size first; then shrink and roam.
  return (
    search([1, 0.85], W * 0.2) ??
    search([1, 0.85, 0.72, 0.6, 0.5, 0.42], W) ?? {
      left: Math.round(Math.min(Math.max(pref, MIN_W), W - MIN_W - 40)),
      bottom: Math.round(bottoms[bottoms.length - 1]),
      width: MIN_W,
    }
  );
}
