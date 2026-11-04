"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollProgress — a thin River hairline at the very top that fills
 * with page scroll, plus a scene spy that lights the desktop scene
 * rail as each homepage scene passes through. Presentation only:
 * every section stays real, crawlable content.
 */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.display = "none";
      return;
    }

    const tween = gsap.to(el, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    });

    const links = Array.from(document.querySelectorAll(".scene-rail a"));
    const spies = links
      .map((a) => {
        const hash = a.getAttribute("href");
        if (!hash || !hash.startsWith("#")) return null;
        const sec = document.querySelector(hash);
        if (!sec) return null;
        return ScrollTrigger.create({
          trigger: sec,
          start: "top center",
          end: "bottom center",
          onToggle: (self) => {
            if (self.isActive) {
              links.forEach((l) => l.classList.remove("active"));
              a.classList.add("active");
            }
          },
        });
      })
      .filter(Boolean);

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      spies.forEach((t) => t?.kill());
    };
  }, []);

  return <div ref={bar} className="scroll-progress" aria-hidden="true" />;
}
