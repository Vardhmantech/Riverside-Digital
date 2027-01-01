"use client";

import { usePathname } from "next/navigation";
import { CONTACT_PHONE } from "@/lib/contact";

/** Sticky "tap to call" on every public page: the zebrafant on the phone.
    Renders nothing until CONTACT_PHONE is set, so it can never dial a wrong number. */
export function CallButton() {
  const pathname = usePathname() || "/";
  const tel = CONTACT_PHONE.replace(/[^\d+]/g, "");
  if (!tel || pathname.startsWith("/admin")) return null;
  return (
    <a href={`tel:${tel}`} className={`zf-call${pathname === "/" ? " zf-call--deck" : ""}`} aria-label={`Call us on ${CONTACT_PHONE}`}>
      <span className="zf-call__label" aria-hidden="true">Call us</span>
      <span className="zf-call__badge" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/zebrafant-call.webp" alt="" width={200} height={200} draggable={false} />
        <i className="zf-call__tel">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor" />
          </svg>
        </i>
      </span>
    </a>
  );
}
