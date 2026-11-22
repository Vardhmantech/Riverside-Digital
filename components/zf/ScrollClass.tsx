"use client";

import { useEffect } from "react";

/** Toggles `name` on <html> once the page scrolls past `at` × viewport height. */
export function ScrollClass({ name, at = 0.4 }: { name: string; at?: number }) {
  useEffect(() => {
    const html = document.documentElement;
    let raf = 0;
    const check = () => {
      raf = 0;
      html.classList.toggle(name, window.scrollY > window.innerHeight * at);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      html.classList.remove(name);
    };
  }, [name, at]);
  return null;
}
