"use client";
import { useEffect, useRef } from "react";
import { Accent } from "@/components/zf/Accent";

export function CursorRipple() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const hero = document.getElementById("hero-zone") || document.getElementById("intro");
    const el = ref.current;
    if (!hero || !el) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    let ticking = false;
    const spawn = () => {
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.classList.remove("go");
      void el.offsetWidth;
      el.classList.add("go");
      ticking = false;
    };
    const onMove = (e: MouseEvent) => {
      const r = hero.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(spawn);
      }
    };
    hero.addEventListener("mousemove", onMove);
    return () => {
      hero.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="ripple-ring" aria-hidden="true" />;
}

export function Marquee({ words }: { words: string[] }) {
  return (
    <div className="zf-ticker" aria-label="Services ticker">
      <div className="zf-ticker__track">
        {[0, 1].map((half) => (
          <span className="zf-ticker__set" key={half} aria-hidden={half === 1}>
            {words.map((w, i) => (
              <span className="zf-ticker__word" key={`${half}-${i}`}>
                {w}
                <i className="zf-ticker__mark" aria-hidden="true" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ScoreBars({ scores }: { scores: { label: string; value: number }[] }) {
  return (
    <div className="zf-scores">
      {scores.map((s) => (
        <div className="score-row" key={s.label}>
          <span className="label">{s.label}</span>
          <span className="value">{s.value}/100</span>
          <span className="score-bar" role="img" aria-label={`${s.label}: ${s.value} out of 100`}>
            <i style={{ width: `${s.value}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

export function CloseCta({
  kicker,
  headline,
  body,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}: {
  kicker: string;
  headline: string;
  body: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  dark?: boolean;
}) {
  return (
    <section className="zf-cta" aria-label="Start a project">
      <div className="zf-cta__line" aria-hidden="true" />
      <div className="zf-cta__inner">
        <p className="zf-eyebrow">
          <span className="zf-eyebrow__mark" aria-hidden="true" />
          {kicker}
        </p>
        <h2 className="zf-h2"><Accent text={headline} /></h2>
        <p className="zf-body">{body}</p>
        <div className="zf-actions">
          <a href={primaryHref} className="zf-btn">
            {primaryLabel} <span className="zf-arrow" aria-hidden="true">→</span>
          </a>
          {secondaryLabel && secondaryHref ? (
            <a href={secondaryHref} className="zf-btn zf-btn--ghost">
              {secondaryLabel} <span className="zf-arrow" aria-hidden="true">→</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
