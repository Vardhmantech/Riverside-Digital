"use client";
import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Currents } from "./RealWaves";
import { StepIcon } from "./zf/Slides";
import { Accent } from "@/components/zf/Accent";

gsap.registerPlugin(ScrollTrigger);

const CATS = [
  "Brand Clarity",
  "Social Presence",
  "Content Strategy",
  "SEO Visibility",
  "Automation Readiness",
];

const STEPS = [
  { t: "Enter", d: "Website or handle. No signup." },
  { t: "Scan", d: "Five scores in about a minute." },
  { t: "Win", d: "Quick wins for this week." },
];

export type AuditJourneyCopy = {
  kicker: string;
  headline: string;
  body: string;
  buttonLabel: string;
  buttonHref: string;
};

/**
 * AuditJourney — the audit section pins in place while scrolling
 * runs the demo itself: steps light up one by one and the five
 * score bars fill in sequence. Desktop + full motion only; everywhere
 * else (mobile, reduced motion, no JS) it renders as the same calm
 * static panel with everything visible.
 */
export function AuditJourney({
  copy,
  scores,
}: {
  copy: AuditJourneyCopy;
  scores: number[];
}) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", () => {
      const fills = Array.from(el.querySelectorAll<HTMLElement>(".aj-fill"));
      const steps = Array.from(el.querySelectorAll<HTMLElement>(".aj-step"));
      fills.forEach((f) => (f.style.width = "0%"));

      const apply = (p: number) => {
        fills.forEach((f, i) => {
          const v = Number(f.dataset.v || 0);
          const local = Math.min(1, Math.max(0, p * fills.length - i));
          f.style.width = `${Math.round(local * v)}%`;
        });
        const active = Math.min(steps.length - 1, Math.floor(p * steps.length));
        steps.forEach((s, i) => s.classList.toggle("on", i <= active));
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 84px",
        end: "+=160%",
        scrub: 0.6,
        pin: true,
        anticipatePin: 1,
        fastScrollEnd: true,
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => apply(self.progress),
      });
      return () => {
        st.kill();
        fills.forEach((f) => (f.style.width = `${f.dataset.v}%`));
        steps.forEach((s) => s.classList.add("on"));
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="block" id="audit" aria-labelledby="audit-h" style={{ paddingTop: 72 }}>
      <span className="section-index">
        <i />
        03 · {copy.kicker}
      </span>
      <div ref={root} className="audit-pin">
        <div className="audit-shell">
          <Currents color="rgba(56,182,255,0.20)" lines={4} />
          <div className="audit-luxe" style={{ position: "relative" }}>
            <div>
              <h2 className="section-title" id="audit-h" style={{ color: "#fff" }}>
                <Accent text={copy.headline} />
              </h2>
              <p className="lead" style={{ color: "#BFD6EC" }}>
                {copy.body}
              </p>
              <div className="audit-steps">
                {STEPS.map((s, i) => (
                  <div key={s.t} className="aj-step on">
                    <i className="aj-step__ico" aria-hidden="true">
                      <StepIcon i={i} />
                    </i>
                    <strong>{s.t}</strong>
                    <span>{s.d}</span>
                  </div>
                ))}
              </div>
              <div className="row mt">
                <Link href={copy.buttonHref} className="btn primary">
                  {copy.buttonLabel}
                </Link>
                <span className="time-badge">About 60 seconds</span>
              </div>
              <p className="audit-hint" aria-hidden="true">
                Keep scrolling — the audit runs itself ↓
              </p>
            </div>
            <div className="audit-glow">
              <div className="audit-panel" aria-label="Sample audit preview">
                <h3>Live preview</h3>
                <div>
                  {CATS.map((c, i) => {
                    const v = scores[i] ?? 65;
                    return (
                      <div className="score-row" key={c}>
                        <span className="label">{c}</span>
                        <span className="value">{v}/100</span>
                        <span className="aj-bar" role="img" aria-label={`${c}: ${v} out of 100`}>
                          <i className="aj-fill" data-v={v} style={{ width: `${v}%` }} />
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p style={{ color: "#bfd6ec", fontSize: 14, marginBottom: 0 }}>
                  Sample scores. Run the audit for your own numbers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
