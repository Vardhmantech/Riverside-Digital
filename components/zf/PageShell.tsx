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
}: {
  phase: ZfPhase;
  mascotX?: number;
  mascotScale?: number;
  children: ReactNode;
  className?: string;
  sky?: boolean;
  heroImage?: string;
}) {
  return (
    <div className={`zf-page ${className}`} data-phase={phase}>
      <Scene phase={phase} mascotX={mascotX} mascotScale={mascotScale} still sky={sky} heroImage={heroImage} />
      <div className="zf-page__fade" aria-hidden="true" />
      <div className="zf-page__content">{children}</div>
    </div>
  );
}
