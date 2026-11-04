"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

export type WorkItem = {
  id: string;
  client: string;
  slug: string;
  sector: string;
  serviceTags: string[];
  headlineMetric: string;
  metricLabel: string;
  heroImage?: string;
};

export function WorkCarousel({ items }: { items: WorkItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".zf-work-card");
    if (!card) return;
    const w = card.offsetWidth + 24;
    const next = Math.round(el.scrollLeft / w);
    setIndex(Math.min(Math.max(next, 0), Math.max(items.length - 1, 0)));
  }, [items.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => el.removeEventListener("scroll", update);
  }, [update]);

  const go = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".zf-work-card");
    const w = (card?.offsetWidth || 600) + 24;
    el.scrollBy({ left: w * dir, behavior: "smooth" });
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  };

  if (!items.length) return null;

  return (
    <div
      className="zf-carousel"
      data-zf-horizontal
      role="region"
      aria-label="Selected work carousel"
      tabIndex={0}
      onKeyDown={onKey}
    >
      <div className="zf-carousel__track" ref={trackRef}>
        {items.map((p, i) => (
          <a
            key={p.id}
            href={`/portfolio/${p.slug}`}
            className="zf-work-card"
            style={{ "--i": i } as CSSProperties}
            aria-label={`${p.client}: ${p.headlineMetric} ${p.metricLabel}. Open case study.`}
          >
            <div
              className={`zf-work-card__visual${p.heroImage ? " has-image" : ""}`}
              style={p.heroImage ? { backgroundImage: `url("${p.heroImage}")` } : undefined}
            >
              <span className="zf-work-card__sector">{p.sector}</span>
              <span className="zf-work-card__metric">{p.headlineMetric}</span>
              <span className="zf-work-card__label">{p.metricLabel}</span>
              <span className="zf-work-card__stripes" aria-hidden="true" />
            </div>
            <div className="zf-work-card__body">
              <div>
                <h3>{p.client}</h3>
                <p>{(p.serviceTags || []).join(" · ")}</p>
              </div>
              <span className="zf-work-card__open">
                Open story <i aria-hidden="true">→</i>
              </span>
            </div>
          </a>
        ))}
      </div>

      <div className="zf-carousel__controls">
        <button type="button" onClick={() => go(-1)} aria-label="Previous project" disabled={index <= 0}>
          ←
        </button>
        <span>
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next project"
          disabled={index >= items.length - 1}
        >
          →
        </button>
      </div>
    </div>
  );
}
