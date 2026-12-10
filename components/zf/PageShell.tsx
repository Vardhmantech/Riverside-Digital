import type { ReactNode } from "react";
import { Scene, type ZfPhase } from "./Scene";

export function PageShell({
  phase,
  mascotX = 70,
  mascotScale = 0.78,
  children,
  className = "",
  sky = false,
  heroImage,
  backdrop,
  mascot = true,
}: {
  phase: ZfPhase;
  mascotX?: number;
  mascotScale?: number;
  children: ReactNode;
  className?: string;
  sky?: boolean;
  heroImage?: string;
  /** Full-bleed animated art painted between the scene and the mascot. */
  backdrop?: ReactNode;
  /** false: no walking zebrafant on this page. */
  mascot?: boolean;
}) {
  return (
    <div className={`zf-page ${className}`} data-phase={phase}>
      {backdrop ? (
        <>
          <Scene phase={phase} still sky={sky} heroImage={heroImage} mascot="none" />
          <div className="zf-page__backdrop" aria-hidden="true">{backdrop}</div>
          {mascot ? <Scene phase={phase} mascotX={mascotX} mascotScale={mascotScale} still mascot="only" className="zf-page__mascot" /> : null}
        </>
      ) : (
        <Scene phase={phase} mascotX={mascotX} mascotScale={mascotScale} still sky={sky} heroImage={heroImage} mascot={mascot ? "inline" : "none"} />
      )}
      <div className="zf-page__fade" aria-hidden="true" />
      <div className="zf-page__content">{children}</div>
    </div>
  );
}
