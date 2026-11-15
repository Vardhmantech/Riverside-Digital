"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";

/**
 * Work page campaign cards — MCG-style media-first grid.
 * `media` comes from the portfolio row's `extra` JSON:
 *   [{ "type": "image" | "video" | "youtube", "src": "/…", "poster"?: "/…", "alt"?: "…" }]
 * With no media, each card shows three authored typographic slides
 * (cover → metric → services) so the slideshow works without photography.
 */
export type PfSlide = { type: "image" | "video" | "youtube"; src: string; poster?: string; alt?: string };

export type PfCardItem = {
  id: string;
  client: string;
  slug: string;
  sector: string;
  serviceTags?: string[];
  headlineMetric: string;
  metricLabel: string;
  media?: PfSlide[];
  ratio?: string; // optional frame aspect (e.g. "16 / 9"); default 1:1
};

const AUTOPLAY_MS = 4200;

// accept watch + short links: youtube.com/watch?v=ID and youtu.be/ID
const ytId = (src: string) => src.match(/(?:youtu\.be\/|v=)([\w-]{11})/)?.[1] ?? "";

function slidesOf(p: PfCardItem) {
  if (p.media && p.media.length) {
    return p.media.map((m) =>
      m.type === "video"
        ? { kind: "video" as const, src: m.src, poster: m.poster }
        : m.type === "youtube"
          ? { kind: "youtube" as const, id: ytId(m.src), title: m.alt || "" }
          : { kind: "image" as const, src: m.src, alt: m.alt || `${p.client} campaign visual` },
    );
  }
  return [{ kind: "cover" as const }, { kind: "metric" as const }, { kind: "tags" as const }];
}

function Card({ p }: { p: PfCardItem }) {
  const slides = slidesOf(p);
  const multi = slides.length > 1;
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0); // bumps to restart the autoplay timer after manual nav
  const reduce = useRef(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    reduce.current =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("zf-reduced");
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!multi || !visible || paused || reduce.current) return;
    // hold the frame while a film slide is up — never rotate away mid-playback
    const k = slides[active]?.kind;
    if (k === "video" || k === "youtube") return;
    const t = setInterval(() => setActive((a) => (a + 1) % slides.length), AUTOPLAY_MS);
    return () => clearInterval(t);
  }, [multi, visible, paused, tick, slides.length, active]);

  // Videos run only while their slide is active and the card is on screen.
  useEffect(() => {
    const v = root.current?.querySelectorAll(".zf-pf-slide")[active]?.querySelector("video");
    if (!v) return;
    if (visible && !reduce.current) v.play().catch(() => {});
    else v.pause();
  }, [active, visible]);

  const go = useCallback(
    (i: number) => {
      setActive((i + slides.length) % slides.length);
      setTick((t) => t + 1);
    },
    [slides.length],
  );

  const tags = (p.serviceTags || []).join(" · ");

  return (
    <article
      ref={root}
      className="zf-pf-card"
      data-sector={p.sector}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="zf-pf-media" style={p.ratio ? ({ aspectRatio: p.ratio } as CSSProperties) : undefined}>
        {slides.map((s, i) => (
          <div
            key={i}
            className={`zf-pf-slide zf-pf-slide--${s.kind}${i === active ? " is-on" : ""}`}
            aria-hidden={i !== active}
          >
            {s.kind === "cover" && (
              <>
                <span className="zf-pf-slide__sec">{p.sector}</span>
                <span className="zf-pf-slide__name">{p.client}</span>
              </>
            )}
            {s.kind === "metric" && (
              <>
                <span className="zf-pf-slide__metric">{p.headlineMetric}</span>
                <span className="zf-pf-slide__label">{p.metricLabel}</span>
              </>
            )}
            {s.kind === "tags" && (
              <>
                <span className="zf-pf-slide__sec">Services</span>
                <span className="zf-pf-slide__tags">{tags}</span>
              </>
            )}
            {s.kind === "image" && <img src={(s as any).src} alt={(s as any).alt || ""} loading="lazy" />}
            {s.kind === "video" && (
              <video src={(s as any).src} poster={(s as any).poster} muted loop playsInline preload="metadata" />
            )}
            {s.kind === "youtube" && visible && i === active && (s as any).id && (
              // mounted only while the card is on screen and its slide is active —
              // leaving the viewport or the slide unmounts it and stops playback
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${(s as any).id}?autoplay=1&mute=1&loop=1&playlist=${(s as any).id}&playsinline=1&rel=0`}
                title={(s as any).title || `${p.client} film`}
                allow="autoplay; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
              />
            )}
          </div>
        ))}
        {multi && (
          <div className="zf-pf-ui">
            <button type="button" className="zf-pf-nav" onClick={() => go(active - 1)} aria-label={`Previous slide — ${p.client}`}>
              ‹
            </button>
            {slides.length > 12 ? (
              // a 26-dot row would overflow the frame — swap dots for a counter
              <span className="zf-pf-count" aria-live="polite">
                {active + 1} / {slides.length}
              </span>
            ) : (
              <div className="zf-pf-dots" role="group" aria-label={`${p.client} slides`}>
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`zf-pf-dot${i === active ? " is-on" : ""}`}
                    aria-label={`Slide ${i + 1} of ${slides.length}`}
                    aria-current={i === active}
                    onClick={() => go(i)}
                  />
                ))}
              </div>
            )}
            <button type="button" className="zf-pf-nav" onClick={() => go(active + 1)} aria-label={`Next slide — ${p.client}`}>
              ›
            </button>
          </div>
        )}
      </div>
      <div className="zf-pf-body">
        <p className="zf-pf-sector">{p.sector}</p>
        <h2 className="zf-pf-client">{p.client}</h2>
        {tags && <p className="zf-pf-tags">{tags}</p>}
        <p className="zf-pf-proof">
          <em>{p.headlineMetric}</em> {p.metricLabel}
        </p>
      </div>
      <Link href={`/portfolio/${p.slug}`} className="zf-pf-cover" aria-label={`${p.client} — ${p.headlineMetric} ${p.metricLabel}`} />
    </article>
  );
}

export function WorkGrid({ items }: { items: PfCardItem[] }) {
  const [sector, setSector] = useState("All");
  const sectors = Array.from(new Set(items.map((p) => p.sector).filter(Boolean)));
  const list = sector === "All" ? items : items.filter((p) => p.sector === sector);

  return (
    <div>
      <div className="zf-chips" role="group" aria-label="Filter work by sector">
        {["All", ...sectors].map((s) => (
          <button
            key={s}
            type="button"
            className={`zf-chip${sector === s ? " is-on" : ""}`}
            aria-pressed={sector === s}
            onClick={() => setSector(s)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="zf-pf-grid">
        {list.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}
