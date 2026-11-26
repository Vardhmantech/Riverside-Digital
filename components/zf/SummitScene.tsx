/**
 * About page backdrop: the real desert-morning photograph (h2.webp, river bed
 * and all) with a small silhouette of a person by a waving planted flag on a
 * far dune crest. Photo and figure share one SVG viewBox, so the figure stays
 * on the crest at every crop. The zebrafant walks the foreground via
 * PageShell's mascot layer. Reduced motion stills the flag.
 */
const W = 1673;
const H = 940;
// Dune crest on the right of the photo, a little left of the photo's own elephant.
const CREST = { x: 1262, y: 509 };

function Figure() {
  const ink = "#24150c";
  return (
    <g transform={`translate(${CREST.x} ${CREST.y})`}>
      {/* soft contact shadow on the sand */}
      <ellipse cx="3" cy="0.6" rx="9" ry="1.4" fill="rgba(60,30,10,.35)" />
      {/* person: legs, body, head, arm up to the pole */}
      <path d="M-1.6 0 L-0.9 -7.2 M1.6 0 L0.9 -7.2" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M-1.9 -7 C-2 -10 -1.7 -12.6 0 -13 C1.7 -12.6 2 -10 1.9 -7 Z" fill={ink} />
      <circle cx="0" cy="-14.6" r="1.6" fill={ink} />
      <path d="M1.4 -11.6 L4.8 -14.2" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
      {/* pole and cloth flag */}
      <line x1="5" y1="0.4" x2="5" y2="-25" stroke={ink} strokeWidth=".8" strokeLinecap="round" />
      <g className="zf-sunrise__flag">
        <path d="M5.2 -24.6 C9 -25.6 12 -23.6 16 -24.4 L15.4 -18.6 C11.6 -17.8 8.8 -19.8 5.2 -18.8 Z" fill="#b8452c" />
      </g>
    </g>
  );
}

function Photo({ className, view }: { className: string; view: string }) {
  return (
    <svg className={className} viewBox={view} preserveAspectRatio="xMidYMid slice" focusable="false">
      <image href="/h2.webp" width={W} height={H} />
      <Figure />
    </svg>
  );
}

export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <Photo className="zf-sunrise__photo zf-sunrise__photo--wide" view={`0 0 ${W} ${H}`} />
      {/* Phones: a crop centred between the flag and the sun. */}
      <Photo className="zf-sunrise__photo zf-sunrise__photo--tall" view={`1040 0 620 ${H}`} />
      <div className="zf-sunrise__shade" />
    </div>
  );
}
