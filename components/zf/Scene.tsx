"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

export type ZfPhase = "golden-hour" | "sunset" | "dusk" | "blue-hour" | "night" | "oasis-night";

type SceneProps = {
  phase: ZfPhase;
  mascotX?: number;
  mascotScale?: number;
  progress?: number;
  walking?: boolean;
  reversing?: boolean;
  walkDuration?: number;
  heroImage?: string;
  /** Photos ship with the phase tint multiplied in; scene skips its tint/grain layers. */
  baked?: boolean;
  priority?: boolean;
  className?: string;
  still?: boolean;
  /** Photo-and-starlight only: no dunes, no mascot, no sun. */
  sky?: boolean;
  /** inline: inside the scene; none: omit; only: render just the mascot (a top layer above slides). */
  mascot?: "inline" | "none" | "only";
  /** Measured px spot/size for the mascot layer (keeps it off text). */
  mascotFit?: { left: number; bottom: number; width: number } | null;
};

function rand(i: number, salt: number) {
  const n = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

const STARS = Array.from({ length: 96 }, (_, i) => ({
  left: round(rand(i, 1) * 100),
  top: round(rand(i, 7) * 62),
  size: round(1 + rand(i, 13) * 2.2),
  delay: round(rand(i, 19) * 9),
  duration: round(4 + rand(i, 23) * 7),
  bright: round(0.35 + rand(i, 29) * 0.65),
}));

const RIVER_GLINTS = Array.from({ length: 14 }, (_, i) => ({
  left: round(2 + rand(i, 31) * 96),
  top: round(24 + rand(i, 37) * 56),
  size: round(3 + rand(i, 41) * 3.4),
  delay: round(rand(i, 43) * 9),
  duration: round(3.6 + rand(i, 47) * 4.2),
}));

// River waves: one seamless sine per layer. The SVG is a fixed 3840px wide
// (four wavelengths of 960px) so a -960px translate loops perfectly at any
// viewport width, while the band height stretches responsively.
const RIVER_WAVE_W = 3840;
const RIVER_WAVE_H = 140;

function riverWavePath(baseline: number, amplitude: number) {
  const wl = 960;
  const h = wl / 2;
  let d = `M0 ${baseline}`;
  for (let x = 0; x < RIVER_WAVE_W; x += wl) {
    d += ` C ${x + h * 0.365} ${baseline - amplitude} ${x + h * 0.635} ${baseline - amplitude} ${x + h} ${baseline}`;
    d += ` C ${x + h * 1.365} ${baseline + amplitude} ${x + h * 1.635} ${baseline + amplitude} ${x + wl} ${baseline}`;
  }
  return `${d} L ${RIVER_WAVE_W} ${RIVER_WAVE_H + 40} L 0 ${RIVER_WAVE_H + 40} Z`;
}

const RIVER_WAVES = {
  back: riverWavePath(38, 7),
  mid: riverWavePath(72, 11),
  front: riverWavePath(104, 15),
};

const CLOUDS = [
  { x: 8, y: 20, w: 28, o: 0.5, d: 96 },
  { x: 48, y: 13, w: 34, o: 0.38, d: 124 },
  { x: 68, y: 27, w: 26, o: 0.46, d: 110 },
  { x: 24, y: 31, w: 20, o: 0.3, d: 138 },
];

const MOTES = Array.from({ length: 20 }, (_, i) => ({
  left: round(rand(i, 41) * 100),
  top: round(42 + rand(i, 43) * 52),
  delay: round(rand(i, 47) * 14),
  duration: round(10 + rand(i, 53) * 16),
  size: round(1 + rand(i, 59) * 2),
}));

export function Scene({
  phase,
  mascotX = 48,
  mascotScale = 1,
  progress = 0,
  walking = false,
  reversing = false,
  walkDuration = 1300,
  heroImage,
  baked = false,
  priority = false,
  className = "",
  still = false,
  sky = false,
  mascot = "inline",
  mascotFit = null,
}: SceneProps) {
  const prints = 18;
  const [photo, setPhoto] = useState<{ current?: string; previous?: string; key: number }>(() => ({
    current: heroImage,
    key: 0,
  }));

  useEffect(() => {
    setPhoto((prev) => {
      if (prev.current === heroImage) return prev;
      return { current: heroImage, previous: prev.current, key: prev.key + 1 };
    });
  }, [heroImage]);

  const style = {
    "--zf-mascot-x": mascotX,
    "--zf-mascot-scale": mascotScale,
    "--zf-walk-duration": `${walkDuration}ms`,
    ...(mascotFit
      ? { "--fit-left": `${mascotFit.left}px`, "--fit-bottom": `${mascotFit.bottom}px`, "--fit-w": `${mascotFit.width}px` }
      : {}),
  } as CSSProperties;

  const mascotEl = (
        <div className="zf-scene__mascot">
        <span className="zf-mascot__shadow" />
        <div className="zf-mascot__dust">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
        <div className="zf-mascot__bob">
          <div className="zf-mascot__turn">
            <img
              className="zf-leg zf-leg--fb"
              src="/zebrafant-rig/leg-fb.webp"
              alt=""
              width={245}
              height={233}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
            />
            <img
              className="zf-leg zf-leg--ff"
              src="/zebrafant-rig/leg-ff.webp"
              alt=""
              width={145}
              height={218}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
            />
            <img
              className="zf-leg zf-leg--nb"
              src="/zebrafant-rig/leg-nb.webp"
              alt=""
              width={163}
              height={248}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
            />
            <img
              className="zf-leg zf-leg--nf"
              src="/zebrafant-rig/leg-nf.webp"
              alt=""
              width={208}
              height={245}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="zf-mascot__img"
              src="/zebrafant-rig/body.webp"
              alt=""
              width={1000}
              height={563}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              draggable={false}
            />
          </div>
        </div>
      </div>
  );

  const rootClass = `zf-scene${heroImage ? " has-photo" : ""}${baked ? " is-baked" : ""}${walking ? " is-walking" : ""}${reversing ? " is-reversing" : ""}${still ? " is-still" : ""}${sky ? " is-sky" : ""}${mascotFit ? " is-fitted" : ""} ${className}`;

  if (mascot === "only") {
    return (
      <div className={rootClass} data-phase={phase} style={style} aria-hidden="true">
        {mascotEl}
      </div>
    );
  }

  return (
    <div
      className={rootClass}
      data-phase={phase}
      style={style}
      aria-hidden="true"
    >
      {photo.previous && (
        <div
          key={`out-${photo.key}`}
          className="zf-scene__photo is-outgoing"
          style={{ backgroundImage: `url("${photo.previous}")` }}
        />
      )}
      {photo.current && (
        <div
          key={`in-${photo.key}`}
          className="zf-scene__photo is-current"
          style={{ backgroundImage: `url("${photo.current}")` }}
        />
      )}

      <div className="zf-scene__sky" />
      <div className="zf-scene__stars">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="zf-star"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              opacity: s.bright,
              animationDelay: `-${s.delay}s`,
              animationDuration: `${s.duration}s`,
            }}
          />
        ))}
        <span className="zf-shooting-star" />
      </div>

      <div className="zf-scene__celestial">
        <span className="zf-celestial__glow" />
        <span className="zf-celestial__disc" />
      </div>

      <div className="zf-scene__clouds">
        {CLOUDS.map((c, i) => (
          <span
            key={i}
            className="zf-cloud"
            style={
              {
                "--c-x": `${c.x}%`,
                "--c-y": `${c.y}%`,
                "--c-w": `${c.w}%`,
                "--c-o": c.o,
                "--c-d": `${c.d}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="zf-scene__horizon-glow" />

      <div className="zf-scene__dunes zf-dunes--far">
        <svg viewBox="0 0 1440 1000" preserveAspectRatio="none" focusable="false">
          <path
            d="M0,600 C140,560 268,572 414,590 C570,610 684,560 836,566 C1002,572 1112,610 1264,588 C1354,576 1404,584 1440,574 L1440,1000 L0,1000 Z"
            fill="var(--zf-dune-far)"
          />
          <path
            d="M0,648 C170,614 300,642 470,634 C652,626 770,654 944,638 C1110,622 1250,650 1440,626 L1440,1000 L0,1000 Z"
            fill="var(--zf-dune-far-2)"
            opacity=".55"
          />
        </svg>
      </div>

      <div className="zf-scene__dunes zf-dunes--mid">
        <svg viewBox="0 0 1440 1000" preserveAspectRatio="none" focusable="false">
          <path
            d="M0,724 C150,684 292,722 452,702 C620,682 734,730 908,710 C1072,692 1204,730 1320,708 C1376,698 1416,706 1440,698 L1440,1000 L0,1000 Z"
            fill="var(--zf-dune-mid)"
          />
          <path
            d="M0,776 C190,742 322,780 500,762 C690,744 812,786 990,766 C1140,750 1286,778 1440,752 L1440,1000 L0,1000 Z"
            fill="var(--zf-dune-mid-2)"
            opacity=".7"
          />
        </svg>
      </div>

      <div className="zf-scene__water">
        <span className="zf-water__glow" />
        <svg viewBox="0 0 700 220" preserveAspectRatio="none" focusable="false">
          <path
            d="M20,164 C120,104 240,182 356,140 C474,98 560,154 690,112 L700,220 L0,220 Z"
            fill="var(--zf-water)"
          />
          <path
            d="M70,178 C180,132 280,192 390,158 C500,124 590,164 682,136"
            fill="none"
            stroke="var(--zf-water-line)"
            strokeWidth="2.5"
            opacity=".7"
          />
          <path
            d="M140,192 C240,158 320,202 430,176 C530,152 606,180 682,158"
            fill="none"
            stroke="var(--zf-water-line)"
            strokeWidth="1.5"
            opacity=".45"
          />
        </svg>
      </div>

      <div className="zf-footprints">
        {Array.from({ length: prints }, (_, i) => {
          const at = i / (prints - 1);
          const visible = at <= progress + 0.01;
          return (
            <span
              key={i}
              className={`zf-footprint${visible ? " is-on" : ""}`}
              style={{
                left: `${7 + at * 76}%`,
                bottom: `${16.1 + Math.sin(i * 1.7) * 0.45}%`,
                opacity: visible ? 0.32 + at * 0.14 : 0,
                transform: `rotate(${i % 2 ? 12 : -8}deg)`,
              }}
            />
          );
        })}
      </div>

      {mascot === "inline" && !sky && mascotEl}

      <div className="zf-scene__foreground">
        <svg viewBox="0 0 1440 1000" preserveAspectRatio="none" focusable="false">
          <path
            d="M0,858 C130,832 270,874 420,852 C570,830 710,868 870,850 C1030,834 1150,872 1290,852 C1360,842 1410,850 1440,842 L1440,1000 L0,1000 Z"
            fill="var(--zf-dune-fore)"
          />
          <path
            d="M0,858 C130,832 270,874 420,852 C570,830 710,868 870,850 C1030,834 1150,872 1290,852 C1360,842 1410,850 1440,842"
            fill="none"
            stroke="var(--zf-sand-light)"
            strokeWidth="2"
            opacity=".14"
          />

          <g className="zf-cacti" fill="none" stroke="var(--zf-foliage)" strokeLinecap="round">
            <g strokeWidth="19" opacity=".95">
              <path d="M132 914 V708" />
              <path d="M132 792 H94 V742" />
              <path d="M141 830 H182 V768" />
              <path d="M132 860 H106 V826" />
            </g>
            <g strokeWidth="17" opacity=".92">
              <path d="M1385 906 V738" />
              <path d="M1385 808 H1346 V760" />
              <path d="M1394 842 H1432 V786" />
            </g>
            <g strokeWidth="10" opacity=".62">
              <path d="M286 906 V830" />
              <path d="M286 864 H266 V840" />
              <path d="M292 882 H312 V856" />
            </g>
            <g strokeWidth="13" opacity=".78">
              <path d="M1246 918 V792" />
              <path d="M1246 850 H1218 V812" />
              <path d="M1253 874 H1279 V838" />
            </g>
          </g>

          <g className="zf-brush" stroke="var(--zf-foliage)" strokeWidth="3" strokeLinecap="round" opacity=".52">
            <path d="M388 910 q11 -28 5 -43 M399 910 q17 -21 24 -31 M411 910 q6 -19 2 -29" />
            <path d="M1018 900 q9 -23 3 -35 M1028 900 q15 -17 21 -26 M1038 900 q5 -16 1 -24" />
            <path d="M624 928 q8 -21 3 -32 M633 928 q13 -16 19 -24 M642 928 q5 -14 1 -21" />
          </g>

          <g className="zf-rocks" fill="var(--zf-foliage)" opacity=".45">
            <ellipse cx="522" cy="930" rx="19" ry="6" />
            <ellipse cx="552" cy="936" rx="10" ry="4" />
            <ellipse cx="1120" cy="938" rx="24" ry="7" />
            <ellipse cx="1092" cy="944" rx="11" ry="4" />
          </g>
        </svg>
      </div>

      <div className="zf-scene__motes">
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="zf-mote"
            style={
              {
                left: `${m.left}%`,
                top: `${m.top}%`,
                width: m.size,
                height: m.size,
                animationDelay: `-${m.delay}s`,
                animationDuration: `${m.duration}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="zf-scene__fireflies">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            style={
              {
                left: `${round(58 + rand(i, 71) * 38)}%`,
                top: `${round(70 + rand(i, 73) * 22)}%`,
                animationDelay: `-${round(rand(i, 79) * 6)}s`,
                animationDuration: `${round(3.5 + rand(i, 83) * 3)}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="zf-scene__tint" />
      <div className="zf-scene__scrim zf-scene__scrim--base" />
      <div className="zf-scene__scrim zf-scene__scrim--about" />
      <div className="zf-scene__river" aria-hidden="true">
        <svg
          className="zf-river__waves"
          viewBox={`0 0 ${RIVER_WAVE_W} ${RIVER_WAVE_H}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path className="zf-river__wave zf-river__wave--back" d={RIVER_WAVES.back} />
          <path className="zf-river__wave zf-river__wave--mid" d={RIVER_WAVES.mid} />
          <path className="zf-river__wave zf-river__wave--front" d={RIVER_WAVES.front} />
        </svg>
        <span className="zf-river__sheen" />
        {RIVER_GLINTS.map((g, i) => (
          <i
            key={i}
            className="zf-river__glint"
            style={
              {
                left: `${g.left}%`,
                top: `${g.top}%`,
                width: g.size,
                height: g.size,
                animationDelay: `-${g.delay}s`,
                animationDuration: `${g.duration}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="zf-scene__grain" />
    </div>
  );
}
