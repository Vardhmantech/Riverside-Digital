"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const FADE = 0.55;
const COOLDOWN = 420;
const WHEEL_STEP = 60;
const SWIPE = 48;

/**
 * BookScroll — the homepage as a stack of full-screen pages. A scroll,
 * swipe or arrow key moves one page at a time; the outgoing page fades
 * away over the next one. A bottom bar tracks the position in the set.
 *
 * Fallback: without `.js-book` (reduced motion / no JS / init error) the
 * same markup renders as a normal stacked document.
 */
export function BookScroll({
  chapters,
  children,
}: {
  chapters: string[];
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const goRef = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const root = rootRef.current;
    const book = bookRef.current;
    const fill = fillRef.current;
    const count = countRef.current;
    const hint = hintRef.current;
    if (!root || !book || !fill || !count) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.remove("js-book");
      return;
    }

    let cleanup: (() => void) | undefined;

    try {
      const pages = Array.from(book.querySelectorAll<HTMLElement>(".page"));
      if (!pages.length) throw new Error("book: no pages");
      document.documentElement.classList.add("js-book");

      const total = pages.length;
      const dots = Array.from(root.querySelectorAll<HTMLButtonElement>(".book-dots button"));
      let active = 0;
      let locked = true;
      let wheelAcc = 0;
      let touchY = 0;
      let tracking = false;
      let coverState: boolean | null = null;
      let progress = 1 / total;
      let lockTimer = 0;
      let wheelTimer = 0;
      let anim: gsap.core.Timeline | null = null;

      const setFill = (value: number) => {
        progress = value;
        fill.style.width = `${(value * 100).toFixed(3)}%`;
      };
      const setCount = (index: number) => {
        const chapter = pages[index]?.dataset.chapter || chapters[index] || "";
        count.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}${chapter ? ` · ${chapter}` : ""}`;
      };
      const setDots = (index: number) => {
        dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
      };
      const setHint = (index: number) => {
        if (hint) hint.style.opacity = index === 0 ? "1" : "0";
      };
      const setCover = (index: number) => {
        const onCover = index === 0;
        if (onCover === coverState) return;
        coverState = onCover;
        window.dispatchEvent(new CustomEvent("riverside:bookcover", { detail: onCover }));
      };

      const showPage = (el: HTMLElement) => {
        el.style.visibility = "visible";
        el.classList.add("is-active");
        el.style.zIndex = "20";
        el.style.pointerEvents = "";
        el.removeAttribute("inert");
        el.removeAttribute("aria-hidden");
      };
      const hidePage = (el: HTMLElement) => {
        el.style.visibility = "hidden";
        el.classList.remove("is-active", "is-leaving");
        el.style.opacity = "1";
        el.style.zIndex = "";
        el.style.pointerEvents = "";
        el.setAttribute("inert", "");
        el.setAttribute("aria-hidden", "true");
      };

      pages.forEach((page, i) => {
        page.style.opacity = "1";
        if (i === 0) showPage(page);
        else hidePage(page);
      });
      book.classList.add("is-ready");
      setFill(progress);
      setCount(0);
      setDots(0);
      setHint(0);
      setCover(0);
      locked = false;

      const go = (index: number) => {
        if (locked || index < 0 || index >= total || index === active) return;
        const from = pages[active];
        const to = pages[index];
        if (!from || !to) return;

        locked = true;
        const startProgress = progress;
        const targetProgress = (index + 1) / total;

        from.classList.remove("is-active");
        from.classList.add("is-leaving");
        from.style.visibility = "visible";
        from.style.zIndex = "30";
        from.style.pointerEvents = "none";
        from.setAttribute("inert", "");
        from.setAttribute("aria-hidden", "true");

        showPage(to);
        to.style.zIndex = "20";
        to.style.pointerEvents = "none";

        active = index;
        setDots(index);
        setCount(index);
        setHint(index);
        setCover(index);

        const finish = () => {
          from.style.visibility = "hidden";
          from.classList.remove("is-leaving");
          from.style.opacity = "1";
          from.style.zIndex = "";
          to.style.pointerEvents = "";
          window.clearTimeout(lockTimer);
          lockTimer = window.setTimeout(() => {
            locked = false;
            wheelAcc = 0;
          }, COOLDOWN);
        };

        if (anim) anim.kill();
        const proxy = { p: startProgress };
        anim = gsap.timeline({ onComplete: finish });
        anim.to(from, { opacity: 0, duration: FADE, ease: "power2.inOut" }, 0);
        anim.to(
          proxy,
          {
            p: targetProgress,
            duration: FADE,
            ease: "power2.inOut",
            onUpdate: () => setFill(proxy.p),
          },
          0,
        );
      };
      goRef.current = go;

      const next = (dir: number) => go(active + dir);

      const onWheel = (e: WheelEvent) => {
        if (e.ctrlKey) return;
        const target = e.target as Element | null;
        if (target && target.closest(".site-header")) return;
        if (e.cancelable) e.preventDefault();
        if (locked) {
          wheelAcc = 0;
          return;
        }
        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 16;
        else if (e.deltaMode === 2) delta *= window.innerHeight;
        wheelAcc += delta;
        window.clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => {
          wheelAcc = 0;
        }, 180);
        if (Math.abs(wheelAcc) < WHEEL_STEP) return;
        const dir = wheelAcc > 0 ? 1 : -1;
        wheelAcc = 0;
        next(dir);
      };

      const onKey = (e: KeyboardEvent) => {
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
        const target = e.target as HTMLElement | null;
        if (target && target.closest("input, textarea, select, [contenteditable='true'], .site-header")) return;
        // Space on a focused control belongs to that control.
        if (e.key === " " && target && target.closest("button, a")) return;
        if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
          e.preventDefault();
          next(1);
        } else if (e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey)) {
          e.preventDefault();
          next(-1);
        } else if (e.key === "Home") {
          e.preventDefault();
          go(0);
        } else if (e.key === "End") {
          e.preventDefault();
          go(total - 1);
        }
      };

      const onTouchStart = (e: TouchEvent) => {
        tracking = false;
        if (e.touches.length !== 1) return;
        const target = e.target as Element | null;
        if (target && target.closest(".site-header")) return;
        touchY = e.touches[0].clientY;
        tracking = true;
      };
      const onTouchMove = (e: TouchEvent) => {
        if (!tracking || locked || e.touches.length !== 1) return;
        const dy = touchY - e.touches[0].clientY;
        if (Math.abs(dy) > 8 && e.cancelable) e.preventDefault();
      };
      const onTouchEnd = (e: TouchEvent) => {
        if (!tracking) return;
        tracking = false;
        if (locked || e.changedTouches.length !== 1) return;
        const dy = touchY - e.changedTouches[0].clientY;
        if (Math.abs(dy) < SWIPE) return;
        next(dy > 0 ? 1 : -1);
      };

      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("keydown", onKey);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd, { passive: true });

      cleanup = () => {
        window.clearTimeout(lockTimer);
        window.clearTimeout(wheelTimer);
        window.removeEventListener("wheel", onWheel);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("touchend", onTouchEnd);
        if (anim) anim.kill();
        book.classList.remove("is-ready");
        document.documentElement.classList.remove("js-book");
        if (coverState) {
          window.dispatchEvent(new CustomEvent("riverside:bookcover", { detail: false }));
        }
      };
    } catch {
      document.documentElement.classList.remove("js-book");
    }

    return () => cleanup?.();
  }, [chapters]);

  return (
    <div id="book-root" ref={rootRef}>
      <div className="book-stage">
        <div className="book" ref={bookRef}>
          {children}
        </div>
        <div className="book-ui">
          <nav className="book-dots" aria-label="Chapters">
            {chapters.map((title, i) => (
              <button key={title} type="button" onClick={() => goRef.current(i)} aria-label={`Go to chapter ${i + 1}: ${title}`}>
                <span aria-hidden="true">{title}</span>
              </button>
            ))}
          </nav>
          <div className="book-progress" aria-hidden="true">
            <span className="book-progress-count" ref={countRef}>
              01 / {String(chapters.length).padStart(2, "0")}
            </span>
            <span className="book-progress-track">
              <i ref={fillRef} />
            </span>
          </div>
          <div className="book-hint" ref={hintRef} aria-hidden="true">
            Scroll or swipe to explore
          </div>
        </div>
      </div>
    </div>
  );
}
