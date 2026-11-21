/**
 * The zebrafant as a round emblem (services orbit core): the real mascot
 * artwork cropped to its head — eye, ear, tusks and trunk — inside a warm
 * amber badge. Decorative.
 */
export function ZebrafantBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`zf-zbadge ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/zebrafant.webp" alt="" width={1000} height={563} loading="lazy" draggable={false} />
    </span>
  );
}
