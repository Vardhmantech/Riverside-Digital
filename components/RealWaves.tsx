"use client";
import { useEffect, useRef } from "react";

type Layer = {
  color: string;
  alpha: number;
  amp: number; // px at 120px height, scaled
  len: number; // wavelength px
  speed: number; // rad/sec
  yBase: number; // 0..1 fraction from top
  phase: number;
};

/**
 * RealWaves — a lightweight canvas ocean. Multiple translucent sine layers
 * drift continuously, with a soft pointer swell so the water feels alive.
 * - Pauses off-screen (IntersectionObserver) + when tab hidden
 * - Renders one static frame under prefers-reduced-motion
 * - DPR capped at 1.5 for perf
 */
export function RealWaves({
  height = 120,
  colors = ["#0B3C7A", "#38B6FF", "#F8F9FA"],
  alphas = [0.55, 0.75, 1],
  speed = 1,
  ampScale = 1,
  flip = false,
  interactive = false,
  className = "",
  label = "Decorative waves",
}: {
  height?: number;
  colors?: string[];
  alphas?: number[];
  speed?: number;
  ampScale?: number;
  flip?: boolean;
  interactive?: boolean;
  className?: string;
  label?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; active: boolean }>({ x: -9999, active: false });

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const canvasEl = canvasRef.current;
    if (wrapEl === null || canvasEl === null) return;
    const g = canvasEl.getContext("2d");
    if (g === null) return;
    const wrap: HTMLDivElement = wrapEl;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = g;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = height;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

    const layers: Layer[] = colors.map((color, i) => {
      const n = colors.length;
      const pos = n === 1 ? 0.55 : 0.42 + (i / (n - 1)) * 0.42; // spread vertically
      return {
        color,
        alpha: alphas[i] ?? 1,
        amp: (10 + (n - 1 - i) * 7 + 6) * ampScale,
        len: 260 - i * 34,
        speed: (0.55 + i * 0.22) * speed * (i % 2 === 0 ? 1 : -0.8),
        yBase: flip ? 1 - pos : pos,
        phase: i * 1.7,
      };
    });

    // Calm the final opaque layer: its top edge is the visible seam
    // into the next section, so it sways gently while upper layers dance.
    const seam = layers[layers.length - 1];
    if (seam) {
      seam.amp *= 0.35;
      seam.speed *= 0.6;
    }

    let lastW = 0;
    function resize() {
      const nw = Math.max(320, Math.round(wrap.getBoundingClientRect().width));
      if (nw === lastW) return;
      lastW = nw;
      w = nw;
      h = height;
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function draw(t: number) {
      ctx.clearRect(0, 0, w, h);
      const px = pointer.current.active ? pointer.current.x : -9999;
      for (const L of layers) {
        ctx.beginPath();
        ctx.moveTo(0, flip ? 0 : h);
        const step = 5;
        for (let x = 0; x <= w + step; x += step) {
          let y =
            h * L.yBase +
            Math.sin(x / L.len + t * L.speed + L.phase) * L.amp +
            Math.sin(x / (L.len * 0.45) - t * L.speed * 0.7 + L.phase * 2) * L.amp * 0.35;
          if (px > -100) {
            const d = (x - px) / 130;
            y -= Math.exp(-d * d) * L.amp * 1.6; // pointer swell
          }
          const yy = flip ? h - y : y;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(w, flip ? 0 : h);
        ctx.closePath();
        ctx.globalAlpha = L.alpha;
        ctx.fillStyle = L.color;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !reduced) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame((ms) => loop(ms / 1000));
        }
      },
      // Start/stop 120px off-screen so canvases never pop exactly
      // at the viewport edge mid-scroll.
      { threshold: 0, rootMargin: "120px 0px" }
    );
    io.observe(wrap);

    let last = 0.6;
    void last;
    function loop(nowSec: number) {
      if (!visible || document.hidden) return;
      draw(nowSec);
      raf = requestAnimationFrame((ms) => loop(ms / 1000));
    }

    if (reduced) {
      draw(0.6); // one calm static frame
    } else {
      raf = requestAnimationFrame((ms) => loop(ms / 1000));
    }

    const onVis = () => {
      if (!document.hidden && visible && !reduced) {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame((ms) => loop(ms / 1000));
      } else {
        cancelAnimationFrame(raf);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    let onMove: ((e: PointerEvent) => void) | null = null;
    const onLeave = () => {
      pointer.current.active = false;
    };
    if (interactive) {
      onMove = (e: PointerEvent) => {
        const r = wrap.getBoundingClientRect();
        pointer.current.x = e.clientX - r.left;
        pointer.current.active = true;
      };
      wrap.addEventListener("pointermove", onMove);
      wrap.addEventListener("pointerleave", onLeave);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      if (onMove) wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [height, speed, ampScale, flip, interactive, colors.join("|"), alphas.join("|")]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`real-waves ${className}`}
      style={{ height, lineHeight: 0, overflow: "hidden" }}
    >
      <canvas ref={canvasRef} role="presentation" aria-label={label} />
    </div>
  );
}

/**
 * Currents — whisper-thin flowing lines across a whole section background.
 * Same engine discipline: pauses off-screen, static under reduced motion.
 */
export function Currents({
  color = "rgba(56,182,255,0.16)",
  lines = 3,
  className = "",
}: {
  color?: string;
  lines?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const canvasEl = canvasRef.current;
    if (wrapEl === null || canvasEl === null) return;
    const g = canvasEl.getContext("2d");
    if (g === null) return;
    const wrap: HTMLDivElement = wrapEl;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = g;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);

    let cw = 0;
    let chh = 0;
    function resize() {
      const rect = wrap.getBoundingClientRect();
      const nw = Math.max(320, Math.round(rect.width));
      const nh = Math.max(200, Math.round(rect.height));
      if (nw === cw && nh === chh) return;
      cw = nw;
      chh = nh;
      w = nw;
      h = nh;
      canvas.width = Math.round(w * DPR);
      canvas.height = Math.round(h * DPR);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function draw(t: number) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < lines; i++) {
        const yBase = h * (0.2 + (i / Math.max(1, lines - 1)) * 0.6);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y =
            yBase +
            Math.sin(x / 240 + t * (0.35 + i * 0.12) + i * 2.1) * 16 +
            Math.sin(x / 90 - t * 0.3 + i) * 6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const io = new IntersectionObserver((e) => (visible = e[0]?.isIntersecting ?? true), {
      threshold: 0,
      rootMargin: "120px 0px",
    });
    io.observe(wrap);

    if (reduced) {
      draw(1.2);
    } else {
      const loop = (ms: number) => {
        if (visible && !document.hidden) draw(ms / 1000);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [color, lines]);

  return (
    <div ref={wrapRef} aria-hidden="true" className={`currents ${className}`} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
