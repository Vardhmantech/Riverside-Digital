"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * SmoothScroll — site-wide buttery inertial scrolling (Lenis),
 * wired into GSAP's ticker so pinned/scrubbed scenes stay in sync.
 * Skipped entirely under prefers-reduced-motion (native scroll stays),
 * and on the homepage, where the pager owns the wheel/touch input.
 * Same-page anchors glide via lenis.scrollTo instead of jumping.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (pathname === "/") return;

    // Kill the #1 scroll-jitter source: mobile URL-bar resizes
    // retriggering ScrollTrigger measurements mid-scroll.
    ScrollTrigger.config({ ignoreMobileResize: true });

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hooks for scroll scenes that mount after Lenis (the book engine):
    // programmatic glide + a resize that re-measures the runway.
    (window as any).__riversideScrollTo = (top: number) =>
      lenis.scrollTo(top, { duration: 1.2 });
    (window as any).__riversideResize = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);
    // Fonts arriving late shift section heights (and pin boundaries) —
    // remeasure once they're settled instead of shaking mid-scroll.
    if (document.fonts) {
      document.fonts.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -84, duration: 1.4 });
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as any).__riversideScrollTo;
      delete (window as any).__riversideResize;
    };
  }, [pathname]);

  return null;
}
