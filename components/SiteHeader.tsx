"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const NAV = [
  { id: "home", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "services", label: "Services", href: "/#services" },
  { id: "audit", label: "AI Audit", href: "/#audit" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

function pathToSlide(pathname: string) {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/portfolio") || pathname.startsWith("/work")) return "work";
  if (pathname.startsWith("/services")) return "services";
  if (pathname.startsWith("/about")) return "about";
  if (pathname.startsWith("/audit")) return "audit";
  if (pathname.startsWith("/contact")) return "contact";
  return "";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [active, setActive] = useState(() => pathToSlide(pathname || "/"));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState({ x: 0, w: 0 });

  const measure = useCallback(() => {
    const nav = navRef.current;
    const el = active ? linkRefs.current[active] : null;
    if (!nav || !el) {
      setIndicator({ x: 0, w: 0 });
      return;
    }
    const navBox = nav.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    setIndicator({ x: box.left - navBox.left, w: box.width });
  }, [active]);

  useEffect(() => {
    const onSlide = (e: Event) => {
      const id = (e as CustomEvent<{ id?: string }>).detail?.id;
      if (id) setActive(id);
    };
    const onScroll = () => setScrolled(window.scrollY > 10);
    const onHash = () => {
      if (window.location.pathname === "/") {
        const id = window.location.hash.replace("#", "");
        if (NAV.some((n) => n.id === id)) setActive(id);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1024) setOpen(false);
      measure();
    };

    onHash();
    onScroll();
    window.addEventListener("zebrafant:slide", onSlide);
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("zebrafant:slide", onSlide);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [measure]);

  useEffect(() => {
    setActive(pathname === "/" ? (window.location.hash.replace("#", "") || "home") : pathToSlide(pathname || "/"));
    setOpen(false);
  }, [pathname]);

  useLayoutEffect(() => {
    measure();
  }, [measure, pathname]);

  useEffect(() => {
    if (document.fonts?.ready) document.fonts.ready.then(measure).catch(() => {});
  }, [measure]);

  useEffect(() => {
    document.body.classList.toggle("zf-menu-open", open);
    return () => document.body.classList.remove("zf-menu-open");
  }, [open]);

  return (
    <header className={`zf-header site-chrome${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="zf-header__inner">
        <a href="/#home" className="zf-brand" aria-label="Riverside Digital home">
          <span className="zf-brand__mark">
            <Logo size={38} />
          </span>
          <span className="zf-brand__name">
            Riverside <em>Digital</em>
          </span>
        </a>

        <nav className="zf-nav" aria-label="Primary" ref={navRef}>
          <span
            className="zf-nav__indicator"
            style={{ "--zf-nav-x": `${indicator.x}px`, "--zf-nav-w": `${indicator.w}px` } as CSSProperties}
            aria-hidden="true"
          />
          {NAV.map((item) => (
            <a
              key={item.id}
              ref={(el) => {
                linkRefs.current[item.id] = el;
              }}
              href={item.href}
              className={`zf-nav__link${active === item.id ? " is-active" : ""}`}
              aria-current={active === item.id ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a href="/#contact" className={`zf-header__cta${active === "contact" ? " is-active" : ""}`}>
          <span>Start a project</span>
          <span className="zf-arrow" aria-hidden="true">→</span>
        </a>

        <button
          className="zf-menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="zf-mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span>{open ? "Close" : "Menu"}</span>
          <i aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div className="zf-menu" id="zf-mobile-menu">
          <nav className="zf-menu__nav" aria-label="Mobile primary">
            {NAV.map((item, i) => (
              <a
                key={item.id}
                href={item.href}
                className={active === item.id ? "is-active" : ""}
                onClick={() => setOpen(false)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {item.label}
                <i aria-hidden="true">→</i>
              </a>
            ))}
          </nav>
          <div className="zf-menu__foot">
            <a href="/#contact" className="zf-btn" onClick={() => setOpen(false)}>
              Start a project <span className="zf-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
