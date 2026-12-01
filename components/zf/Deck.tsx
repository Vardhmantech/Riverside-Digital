"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { Scene, type ZfPhase } from "./Scene";
import { fitMascot, type MascotFit } from "./mascotFit";

export type DeckSlide = {
  id: string;
  label: string;
  journey: string;
  phase: ZfPhase;
  mascotX: number;
  mascotScale: number;
  image?: string;
  content: ReactNode;
};

type GoOptions = {
  focus?: boolean;
  history?: "push" | "replace" | "none";
};

const WHEEL_THRESHOLD = 40;
const WALK_MS_PER_PCT = 85;
/* Swallow trackpad momentum right after a slide lands so one flick = one slide. */
const WHEEL_COOLDOWN_MS = 550;

function slideIndexFromHash(slides: DeckSlide[], hash: string) {
  const id = hash.replace(/^#/, "");
  return slides.findIndex((s) => s.id === id);
}

function slideIdFromHref(href: string) {
  if (!href) return null;
  if (href.startsWith("#")) return href.slice(1);
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    if (url.hash) return url.hash.replace("#", "");
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const map: Record<string, string> = {
      "/": "home",
      "/home": "home",
      "/about": "about",
      "/services": "services",
      "/audit": "audit",
      "/contact": "contact",
    };
    return map[path] || null;
  } catch {
    return null;
  }
}

function scrollableAt(target: EventTarget | null, deltaY: number) {
  let el = target as HTMLElement | null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const oy = style.overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 2) {
      if (deltaY > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2) {
        return el;
      }
    }
    el = el.parentElement;
  }
  return null;
}

/* Fit each slide to one screen so a scroll always means "next slide"
   (on phones, with one shared scale — see the end of fitSlides):
   scale the slide body down (never below MIN_FIT) until it fits; a slide
   that still can't fit keeps an inner scroll as a last resort. */
const MIN_FIT = 0.72;
function fitSlides(sections: (HTMLElement | null)[]) {
  for (const sec of sections) {
    const sc = sec?.querySelector<HTMLElement>(".zf-slide__scroll");
    const inner = sc?.firstElementChild as HTMLElement | null;
    const body = inner?.querySelector<HTMLElement>(".zf-slide-body");
    if (!sc || !inner || !body) continue;
    body.style.zoom = "";
    sc.classList.remove("is-overflowing");
    const cs = window.getComputedStyle(inner);
    const avail = sc.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let z = 1;
    for (let i = 0; i < 5; i++) {
      const h = body.getBoundingClientRect().height;
      if (h <= avail + 1 || z <= MIN_FIT) break;
      z = Math.max(MIN_FIT, z * (avail / h) - 0.005);
      body.style.zoom = String(z);
    }
    if (body.getBoundingClientRect().height > avail + 1) sc.classList.add("is-overflowing");
    sc.scrollTop = 0;
  }
  // Phones: one scale for every slide, so headings and copy are the same size
  // across the whole deck (the smallest scale any slide needed).
  if (!window.matchMedia("(max-width: 900px)").matches) return;
  const bodies = sections
    .map((sec) => sec?.querySelector<HTMLElement>(".zf-slide__scroll .zf-slide-body"))
    .filter((b): b is HTMLElement => !!b);
  const zMin = Math.min(1, ...bodies.map((b) => Number(b.style.zoom) || 1));
  if (zMin < 1) bodies.forEach((b) => { b.style.zoom = String(zMin); });
}

function anyScrollable(target: EventTarget | null) {
  let el = target as HTMLElement | null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const oy = style.overflowY;
    if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 2) return el;
    el = el.parentElement;
  }
  return null;
}

export function ZebrafantDeck({
  slides,
}: {
  slides: DeckSlide[];
}) {
  const [current, setCurrent] = useState(0);
  const [phase, setPhase] = useState<ZfPhase>(slides[0].phase);
  const [displayX, setDisplayX] = useState(slides[0].mascotX);
  const [displayScale, setDisplayScale] = useState(slides[0].mascotScale);
  const [walking, setWalking] = useState(false);
  const [reversing, setReversing] = useState(false);
  const [walkDuration, setWalkDuration] = useState(1800);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [gone, setGone] = useState(false);
  const [transitionDir, setTransitionDir] = useState<1 | -1 | null>(null);
  const [entering, setEntering] = useState<number | null>(null);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [settled, setSettled] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");

  const deckRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const currentRef = useRef(0);
  const animatingRef = useRef(false);
  const pendingRef = useRef<{ index: number; focus?: boolean } | null>(null);
  const reducedRef = useRef(false);
  const walkTokenRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const wheelAccRef = useRef(0);
  const unlockedAtRef = useRef(0);
  const [fit, setFitState] = useState<MascotFit | null>(null);
  const fitRef = useRef<MascotFit | null>(null);
  const setFit = useCallback((f: MascotFit | null) => {
    fitRef.current = f;
    setFitState(f);
  }, []);
  const measureFit = useCallback(
    (index: number) => fitMascot(slideRefs.current[index], slides[index].mascotX, slides[index].mascotScale),
    [slides]
  );
  const wheelTimerRef = useRef<number | null>(null);
  const touchRef = useRef<{ x: number; y: number; scrollTop: number; target: EventTarget | null } | null>(null);
  const baseTitleRef = useRef("");
  const goRef = useRef<(index: number, opts?: GoOptions) => void>(() => {});

  const after = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = null;
  }, []);

  const setReducedMotion = useCallback((next: boolean) => {
    reducedRef.current = next;
    setReduced(next);
    document.documentElement.classList.toggle("zf-reduced", next);
  }, []);

  const applyIndex = useCallback(
    (index: number) => {
      const slide = slides[index];
      if (!slide) return;
      currentRef.current = index;
      setCurrent(index);
      setPhase(slide.phase);
      setAnnounce(`Slide ${index + 1} of ${slides.length}: ${slide.label}`);
      window.dispatchEvent(new CustomEvent("zebrafant:slide", { detail: { id: slide.id, index } }));
      document.title = index === 0 ? baseTitleRef.current : `${slide.label} — Riverside Digital`;
    },
    [slides]
  );

  const goTo = useCallback(
    (index: number, opts: GoOptions = {}) => {
      if (index < 0 || index >= slides.length) return;
      if (animatingRef.current) {
        pendingRef.current = { index, focus: opts.focus };
        return;
      }
      const from = currentRef.current;
      if (index === from) {
        if (opts.history === "replace") window.history.replaceState(null, "", `#${slides[index].id}`);
        return;
      }

      const dir: 1 | -1 = index > from ? 1 : -1;
      const steps = Math.abs(index - from);
      const duration = reducedRef.current ? 320 : Math.min(1300 + (steps - 1) * 350, 2400);
      // The mascot keeps to its journey: it sets off from wherever it stands,
      // walking left to right as the deck advances, and flips to face left
      // when scrolling back.
      // Measured spot on the next slide that keeps the mascot off all text.
      const prevFit = fitRef.current;
      const nextFit = measureFit(index);
      const walkDistance =
        prevFit && nextFit
          ? (Math.abs(nextFit.left - prevFit.left) / window.innerWidth) * 100
          : Math.abs(slides[index].mascotX - slides[from].mascotX);
      // Steady pace (ms per % of screen) so every step reads the same speed.
      const walkMs = reducedRef.current ? 300 : Math.min(Math.max(walkDistance * WALK_MS_PER_PCT, 1250), 3200);
      const walkToken = ++walkTokenRef.current;
      const swapAt = reducedRef.current ? 60 : 420;

      animatingRef.current = true;
      if (!reducedRef.current) {
        setTransitionDir(dir);
        setEntering(index);
        setLeaving(from);
        setSettled(index);
      }

      setWalking(!reducedRef.current);
      setReversing(!reducedRef.current && (prevFit && nextFit ? nextFit.left < prevFit.left : dir === -1));
      setWalkDuration(walkMs);
      setFit(nextFit);
      setDisplayX(slides[index].mascotX);
      setDisplayScale(slides[index].mascotScale);

      after(swapAt, () => {
        setPhase(slides[index].phase);
        applyIndex(index);
        if (opts.history !== "none") {
          if (opts.history === "replace") {
            window.history.replaceState(null, "", `#${slides[index].id}`);
          } else {
            window.history.pushState(null, "", `#${slides[index].id}`);
          }
        }
      });

      after(980, () => {
        setTransitionDir(null);
        setEntering(null);
        setLeaving(null);
      });

      after(walkMs, () => {
        if (walkTokenRef.current !== walkToken) return;
        setWalking(false);
        setReversing(false);
      });

      after(Math.max(duration, walkMs) + (reducedRef.current ? 100 : 240), () => {
        animatingRef.current = false;
        unlockedAtRef.current = Date.now();
        // Re-check once the slide's reveal has settled.
        const settledFit = measureFit(index);
        const f = fitRef.current;
        if (settledFit && f && (Math.abs(settledFit.left - f.left) > 8 || Math.abs(settledFit.width - f.width) > 8 || settledFit.bottom !== f.bottom)) {
          setWalkDuration(700);
          setFit(settledFit);
        }
        if (opts.focus) {
          const el = slideRefs.current[index]?.querySelector<HTMLElement>("h1, h2");
          el?.focus({ preventScroll: true });
        }
        const pending = pendingRef.current;
        pendingRef.current = null;
        if (pending) goRef.current(pending.index, { focus: pending.focus });
      });
    },
    [after, applyIndex, slides, measureFit, setFit]
  );

  goRef.current = goTo;

  // Boot: deep links, initial walk-in, body classes.
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add("zf-deck-active");
    baseTitleRef.current = document.title;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isReduced = media.matches;
    setReducedMotion(isReduced);

    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener("change", onMotion);

    const initial = slideIndexFromHash(slides, window.location.hash);
    const start = initial > 0 ? initial : 0;
    const slide = slides[start];
    currentRef.current = start;
    setCurrent(start);
    setPhase(slide.phase);
    setDisplayScale(slide.mascotScale);
    setWalkDuration(0);
    setAnnounce(`Slide ${start + 1} of ${slides.length}: ${slide.label}`);
    window.dispatchEvent(new CustomEvent("zebrafant:slide", { detail: { id: slide.id, index: start } }));
    document.title = start === 0 ? baseTitleRef.current : `${slide.label} — Riverside Digital`;

    // The mascot always arrives from the left: start it just off-screen and
    // walk it in once the boot veil lifts.
    fitSlides(slideRefs.current);
    const bootFit = measureFit(start);
    if (isReduced) {
      setDisplayX(slide.mascotX);
      setFit(bootFit);
    } else {
      setDisplayX(-14);
      if (bootFit) setFit({ ...bootFit, left: -bootFit.width });
      after(520, () => {
        setWalkDuration(2600);
        setDisplayX(slide.mascotX);
        setFit(measureFit(start));
      });
    }
    // Fonts and images can shift text after boot; settle the spot again.
    document.fonts?.ready.then(() => fitSlides(slideRefs.current));
    after(3300, () => {
      fitSlides(slideRefs.current);
      if (animatingRef.current) return;
      setWalkDuration(700);
      setFit(measureFit(currentRef.current));
    });
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        fitSlides(slideRefs.current);
        if (animatingRef.current) return;
        setWalkDuration(500);
        setFit(measureFit(currentRef.current));
      }, 180);
    };
    window.addEventListener("resize", onResize);

    const readyTimer = window.setTimeout(() => {
      setReady(true);
      setGone(false);
      html.classList.add("zf-ready");
    }, 320);
    timersRef.current.push(readyTimer);

    const goneTimer = window.setTimeout(() => setGone(true), 1100);
    timersRef.current.push(goneTimer);

    return () => {
      media.removeEventListener("change", onMotion);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      html.classList.remove("zf-deck-active", "zf-ready", "zf-reduced");
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      if (i === current) {
        el.removeAttribute("inert");
        el.setAttribute("aria-hidden", "false");
      } else {
        el.setAttribute("inert", "");
        el.setAttribute("aria-hidden", "true");
      }
    });
  }, [current]);

  // Warm the slide backdrops so switching slides does not flash an empty scene.
  // Close neighbours load eagerly; remaining slides wait until the page has
  // settled so the first paint is not queued behind ten megabytes of photos.
  useEffect(() => {
    const warm = (src?: string) => {
      if (!src) return;
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    };
    const from = currentRef.current;
    const later: string[] = [];
    slides.forEach((slide, i) => {
      if (!slide.image) return;
      if (Math.abs(i - from) <= 1) warm(slide.image);
      else later.push(slide.image);
    });
    const idle = window.setTimeout(() => later.forEach(warm), 900);
    return () => window.clearTimeout(idle);
  }, [slides]);

  // Inputs.
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    const onWheel = (e: WheelEvent) => {
      if (document.body.classList.contains("zf-menu-open")) return;
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      if (scrollableAt(e.target, e.deltaY)) return;
      e.preventDefault();
      if (animatingRef.current || Date.now() - unlockedAtRef.current < WHEEL_COOLDOWN_MS) {
        wheelAccRef.current = 0;
        return;
      }
      wheelAccRef.current += e.deltaY;
      if (wheelTimerRef.current) window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        wheelAccRef.current = 0;
      }, 220);
      if (Math.abs(wheelAccRef.current) < WHEEL_THRESHOLD) return;
      const dir = wheelAccRef.current > 0 ? 1 : -1;
      wheelAccRef.current = 0;
      goRef.current(currentRef.current + dir);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (document.body.classList.contains("zf-menu-open")) return;
      if (e.touches.length !== 1) {
        touchRef.current = null;
        return;
      }
      const t = e.touches[0];
      const scrollEl = anyScrollable(e.target);
      touchRef.current = {
        x: t.clientX,
        y: t.clientY,
        scrollTop: scrollEl?.scrollTop ?? 0,
        target: e.target,
      };
    };

    const onTouchEnd = (e: TouchEvent) => {
      const start = touchRef.current;
      touchRef.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) < 50 && Math.abs(dy) < 50) return;

      const target = start.target as HTMLElement | null;
      const inHorizontal = !!target?.closest(".zf-carousel, [data-zf-horizontal]");
      if (inHorizontal && Math.abs(dx) > Math.abs(dy)) return;

      const scrollEl = anyScrollable(start.target);
      if (scrollEl && Math.abs(scrollEl.scrollTop - start.scrollTop) > 4) return;
      if (scrollEl) {
        const canDown = scrollEl.scrollTop + scrollEl.clientHeight < scrollEl.scrollHeight - 2;
        const canUp = scrollEl.scrollTop > 2;
        if ((dy < 0 && canDown) || (dy > 0 && canUp)) return;
      }

      if (Math.abs(dy) >= 50 && Math.abs(dy) >= Math.abs(dx) * 1.2) {
        e.preventDefault();
        goRef.current(currentRef.current + (dy < 0 ? 1 : -1));
      } else if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        e.preventDefault();
        goRef.current(currentRef.current + (dx < 0 ? 1 : -1));
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (document.body.classList.contains("zf-menu-open")) return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) return;
      const key = e.key;
      const onButtonish = tag === "BUTTON" || tag === "A";

      if (key === "ArrowDown" || key === "ArrowRight" || key === "PageDown" || (key === " " && !e.shiftKey && !onButtonish)) {
        e.preventDefault();
        goRef.current(currentRef.current + 1, { focus: true });
      } else if (key === "ArrowUp" || key === "ArrowLeft" || key === "PageUp" || (key === " " && e.shiftKey)) {
        e.preventDefault();
        goRef.current(currentRef.current - 1, { focus: true });
      } else if (key === "Home") {
        e.preventDefault();
        goRef.current(0, { focus: true });
      } else if (key === "End") {
        e.preventDefault();
        goRef.current(slides.length - 1, { focus: true });
      } else if (/^[1-6]$/.test(key)) {
        const index = Number(key) - 1;
        if (index < slides.length) {
          e.preventDefault();
          goRef.current(index, { focus: true });
        }
      }
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("data-zf-page") || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const id = slideIdFromHref(anchor.getAttribute("href") || "");
      if (!id) return;
      const index = slides.findIndex((s) => s.id === id);
      if (index < 0) return;
      e.preventDefault();
      goRef.current(index, { focus: true });
    };

    const onHash = () => {
      const index = slideIndexFromHash(slides, window.location.hash);
      if (index >= 0 && index !== currentRef.current) {
        goRef.current(index, { focus: false, history: "none" });
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    deck.addEventListener("touchstart", onTouchStart, { passive: true });
    deck.addEventListener("touchend", onTouchEnd, { passive: false });
    window.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("wheel", onWheel);
      deck.removeEventListener("touchstart", onTouchStart);
      deck.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, [slides]);

  const activeSlide = slides[current];
  const isHome = current === 0;
  const total = slides.length;
  const progress = total > 1 ? current / (total - 1) : 0;

  return (
    <div
      ref={deckRef}
      className={`zf-deck${reduced ? " is-reduced" : ""}${ready ? " is-ready" : ""}${
        transitionDir ? ` is-transitioning ${transitionDir === 1 ? "is-forward" : "is-backward"}` : ""
      }`}
      data-phase={phase}
      data-slide={activeSlide.id}
    >
      <Scene
        phase={phase}
        mascotX={displayX}
        mascotScale={displayScale}
        progress={progress}
        walking={walking}
        reversing={reversing}
        walkDuration={walkDuration}
        heroImage={activeSlide.image}
        baked
        priority
        still={reduced}
        mascot="none"
      />

      <div className="zf-slides">
        {slides.map((slide, i) => (
          <section
            key={slide.id}
            id={slide.id}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            className={`zf-slide${i === current ? " is-active" : ""}${i === entering ? " is-entering" : ""}${
              i === leaving ? " is-leaving" : ""
            }${i === settled ? " is-settled" : ""}`}
            aria-label={slide.label}
            aria-hidden={i !== current}
          >
            <div className="zf-slide__scroll">
              <div className="zf-slide__inner">{slide.content}</div>
            </div>
          </section>
        ))}
      </div>

      {/* Mascot rides its own layer above the slides so cards never hide it. */}
      <Scene
        phase={phase}
        mascotX={displayX}
        mascotScale={displayScale}
        walking={walking}
        reversing={reversing}
        walkDuration={walkDuration}
        priority
        still={reduced}
        mascot="only"
        mascotFit={fit}
        className="zf-scene--mascot-layer"
      />

      <nav className="zf-dots" aria-label="Slides">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className={i === current ? "is-active" : ""}
              aria-label={`Go to slide: ${slide.label}`}
              aria-current={i === current ? "true" : undefined}
              onClick={() => goTo(i, { focus: true })}
            >
              <span className="zf-dot" aria-hidden="true" />
              <span className="zf-dot__label" aria-hidden="true">
                {slide.label}
              </span>
            </button>
          ))}
        </nav>

      <footer className={`zf-rail${isHome ? " is-home" : ""}`}>
        <div className="zf-rail__left">
          {isHome ? (
            <button type="button" className="zf-scroll-cue" onClick={() => goTo(1, { focus: true })}>
              <span className="zf-mouse" aria-hidden="true">
                <i />
              </span>
              <span>Scroll to explore</span>
              <span className="zf-rail__line" aria-hidden="true" />
            </button>
          ) : (
            <>
              <span className="zf-rail__count">
                {String(current + 1).padStart(2, "0")} <i>/</i> {String(total).padStart(2, "0")}
              </span>
              <span className="zf-rail__progress" aria-hidden="true">
                <i style={{ width: `${(current / Math.max(total - 1, 1)) * 100}%` }} />
              </span>
              <span className="zf-rail__name">{activeSlide.label}</span>
            </>
          )}
        </div>

        <div className="zf-rail__right">
          <span className="zf-rail__tags">Strategy / Creativity / Growth</span>
        </div>
      </footer>

      <div className="zf-announcer sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </div>

      <div className={`zf-boot${ready ? " is-ready" : ""}${gone ? " is-gone" : ""}`} aria-hidden="true">
        <div className="zf-boot__mark">
          <Logo size={48} />
          <span className="zf-boot__name">
            Riverside <em>Digital</em>
          </span>
        </div>
        <div className="zf-boot__bar">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
