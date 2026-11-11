"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const NAV = [
  { id: "home", label: "Home", href: "/" },
  { id: "about", label: "About", href: "/about" },
  { id: "services", label: "Services", href: "/services" },
  { id: "work", label: "Work", href: "/portfolio" },
  { id: "audit", label: "AI Audit", href: "/audit" },
  { id: "contact", label: "Contact", href: "/contact" },
];

const MORE = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/pages", label: "Site map" },
];

// Route-first nav: the bar is the site map on every page; on the deck the
// active pill follows the slide hash so the two navigators agree.
function activeFromLocation(pathname: string, hash: string) {
  const p = pathname || "/";
  if (p === "/") {
    const h = (hash || "").replace(/^#/, "");
    if (h === "about" || h === "services" || h === "audit" || h === "contact") return h;
    return "home";
  }
  if (p.startsWith("/portfolio")) return "work";
  if (p.startsWith("/about")) return "about";
  if (p.startsWith("/services")) return "services";
  if (p.startsWith("/audit")) return "audit";
  if (p.startsWith("/contact")) return "contact";
  return "";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [active, setActive] = useState(() => activeFromLocation(pathname || "/", ""));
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
    const onScroll = () => setScrolled(window.scrollY > 10);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 1024) setOpen(false);
      measure();
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [measure]);

  useEffect(() => {
    const sync = () => setActive(activeFromLocation(pathname || "/", window.location.hash));
    sync();
    setOpen(false);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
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
        <a href="/" className="zf-brand" aria-label="Riverside Digital home">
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
              data-zf-page={item.id !== "home" ? true : undefined}
              className={`zf-nav__link${active === item.id ? " is-active" : ""}`}
              aria-current={active === item.id ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a href="/contact" data-zf-page className={`zf-header__cta${active === "contact" ? " is-active" : ""}`}>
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
                data-zf-page={item.id !== "home" ? true : undefined}
                className={active === item.id ? "is-active" : ""}
                onClick={() => setOpen(false)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {item.label}
                <i aria-hidden="true">→</i>
              </a>
            ))}
          </nav>
          <div className="zf-menu__more">
            <p className="zf-menu__label">More</p>
            <nav className="zf-menu__sub" aria-label="Mobile secondary">
              {MORE.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
          <div className="zf-menu__foot">
            <a href="/contact" data-zf-page className="zf-btn" onClick={() => setOpen(false)}>
              Start a project <span className="zf-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
