import type { CSSProperties } from "react";
import { ZebrafantBadge } from "./ZebrafantBadge";
import { PointIcon } from "./icons";

type Item = { slug: string; title: string };

const kindFor = (slug: string) => (/ai|automation/.test(slug) ? "bot" : /brand/.test(slug) ? "eye" : "people");

/**
 * Services hero art: the three disciplines orbit the zebrafant emblem —
 * "different disciplines, one bigger picture". Each badge jumps to its
 * section; the orbit pauses on hover/focus so links are easy to hit.
 */
export function ServiceOrbit({ items, className = "" }: { items: Item[]; className?: string }) {
  const list = items.slice(0, 4);
  return (
    <div className={`zf-orbit ${className}`}>
      <span className="zf-orbit__ring" aria-hidden="true" />
      <span className="zf-orbit__ring zf-orbit__ring--inner" aria-hidden="true" />
      <span className="zf-orbit__spark" aria-hidden="true" />
      <div className="zf-orbit__core" aria-hidden="true">
        <ZebrafantBadge className="zf-orbit__emblem" />
      </div>
      <ul className="zf-orbit__track" aria-label="Our services">
        {list.map((s, i) => (
          <li key={s.slug} className="zf-orbit__slot" style={{ "--a": `${(360 / list.length) * i - 90}deg` } as CSSProperties}>
            <a className="zf-orbit__badge" href={`#svc-${s.slug}`}>
              <span className="zf-orbit__icon">
                <PointIcon kind={kindFor(s.slug)} />
              </span>
              <span className="zf-orbit__label">{s.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
