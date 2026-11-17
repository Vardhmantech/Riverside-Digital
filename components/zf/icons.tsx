/* Icon set for point markers — numbered points read as filler; icons carry meaning.
   All glyphs: 20×20, stroke currentColor, so the amber circle styles keep working. */
export function PointIcon({ kind }: { kind: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (kind) {
    case "enter": // door with arrow
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M8 3.5h8.5v13H8" />
          <path d="M3 10h8M8.5 7.5L11 10l-2.5 2.5" />
        </svg>
      );
    case "scan": // radar sweep
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <circle cx="10" cy="10" r="3" />
          <path d="M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3" />
          <path d="M4.7 4.7l2 2M13.3 13.3l2 2" opacity=".55" />
        </svg>
      );
    case "reply": // envelope
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
          <path d="M3.5 6l6.5 4.5L16.5 6" />
        </svg>
      );
    case "chat": // speech bubble
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M3.5 6A2.5 2.5 0 016 3.5h8A2.5 2.5 0 0116.5 6v4a2.5 2.5 0 01-2.5 2.5H8.5L5 15.5v-3H6A2.5 2.5 0 013.5 10V6z" />
          <path d="M7 7.8h6M7 10h3.5" opacity=".7" />
        </svg>
      );
    case "compass": // chart the course
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <circle cx="10" cy="10" r="7" />
          <path d="M12.8 7.2l-1.9 4.6-3.7 1 1.9-4.6z" />
        </svg>
      );
    case "define": // target
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <circle cx="10" cy="10" r="5.5" />
          <circle cx="10" cy="10" r="1.6" />
          <path d="M10 1.8v2M10 16.2v2M1.8 10h2M16.2 10h2" />
        </svg>
      );
    case "design": // pen nib
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M4 16l2.5-7L13 2.5 17.5 7 11 13.5 4 16z" />
          <circle cx="11.5" cy="8.5" r="1.3" />
        </svg>
      );
    case "deliver": // paper plane
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M3 10l14-6-4.5 13-3-5.5L3 10z" />
          <path d="M9.5 11.5L17 4" opacity=".6" />
        </svg>
      );
    case "develop": // code brackets
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M7.5 6.5L4 10l3.5 3.5M12.5 6.5L16 10l-3.5 3.5" />
        </svg>
      );
    case "eye": // brand clarity
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M2.5 10S5.5 5.5 10 5.5 17.5 10 17.5 10s-3 4.5-7.5 4.5S2.5 10 2.5 10z" />
          <circle cx="10" cy="10" r="2" />
        </svg>
      );
    case "people": // social presence
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <circle cx="7.2" cy="7.5" r="2.4" />
          <circle cx="13.8" cy="8.5" r="1.9" />
          <path d="M2.8 15.5c.5-2.6 2.2-3.8 4.4-3.8s3.9 1.2 4.4 3.8M12.3 12.3c2 .1 3.6 1.2 4.1 3.2" />
        </svg>
      );
    case "layout": // content strategy
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <rect x="3" y="3.5" width="14" height="13" rx="1.5" />
          <path d="M3 7.5h14M8 7.5v9" />
        </svg>
      );
    case "search": // SEO visibility
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <circle cx="9" cy="9" r="5" />
          <path d="M13 13l3.5 3.5" />
        </svg>
      );
    case "bot": // automation readiness
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <rect x="5" y="7" width="10" height="8" rx="2" />
          <circle cx="8.2" cy="10.7" r=".9" />
          <circle cx="11.8" cy="10.7" r=".9" />
          <path d="M10 7V4.2" />
          <circle cx="10" cy="3.4" r=".8" />
        </svg>
      );
    default: // findings / win
      return (
        <svg viewBox="0 0 20 20" {...s} aria-hidden="true">
          <path d="M10 3l1.9 3.9 4.3.6-3.1 3 .7 4.2L10 12.7l-3.8 2 .7-4.2-3.1-3 4.3-.6L10 3z" />
        </svg>
      );
  }
}
