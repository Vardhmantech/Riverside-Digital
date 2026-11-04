"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/audit", label: "AI Audit" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [inHero, setInHero] = useState(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide the navbar while the hero fills the screen; slide it in
  // smoothly once the second section arrives. Pages without a
  // hero (#intro) keep the navbar always visible.
  // Starts hidden so the hero loads clean with zero navbar flash.
  useEffect(() => {
    // Book mode: the hero is a fixed stage, so an observer would always
    // report "in view" and the navbar would never appear. BookScroll owns
    // the cover state instead and tells us when to slide in.
    const onCover = (e: Event) => setInHero(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener("riverside:bookcover", onCover);

    if (document.documentElement.classList.contains("js-book")) {
      setInHero(true);
      return () => window.removeEventListener("riverside:bookcover", onCover);
    }

    const hero = document.getElementById("intro");
    if (!hero) {
      setInHero(false);
      return () => window.removeEventListener("riverside:bookcover", onCover);
    }
    const io = new IntersectionObserver(([entry]) => setInHero(entry.isIntersecting), {
      threshold: 0.12,
    });
    io.observe(hero);
    return () => {
      io.disconnect();
      window.removeEventListener("riverside:bookcover", onCover);
    };
  }, []);

  useEffect(() => {
    if (inHero) setOpen(false);
  }, [inHero]);

  return (
    <header
      className={`site-header site-chrome${scrolled ? " scrolled" : ""}${inHero ? " nav-hidden" : ""}`}
      aria-hidden={inHero}
    >
      <div className="wrap bar">
        <Link href="/" className="brand" aria-label="Riverside Digital home">
          <Logo size={34} />
          <span className="brand-name">Riverside Digital</span>
        </Link>
        <button
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={`nav${open ? " open" : ""}`} aria-label="Primary">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <Link href="/contact" className="btn primary small" onClick={() => setOpen(false)}>
            Start a project
          </Link>
        </nav>
      </div>
    </header>
  );
}
