/**
 * About page backdrop: the real desert-morning photograph (h2.webp) with a
 * dark hilltop silhouette rising on the sun side, crowned by a person with
 * arms raised beside a planted, waving flag — an achievement moment shot
 * against the sun. Photo and silhouette share one SVG viewBox, so the
 * figure stays against the sun at every crop. The zebrafant walks in front
 * via PageShell's mascot layer. Reduced motion stills the flag.
 */
const W = 1673;
const H = 940;
const INK = "#1a120d";

/** Hill + climber in local units (person ≈ 110 tall), summit at (0, 0). */
function Summit({ x, y, scale }: { x: number; y: number; scale: number }) {
  const ridge =
    "M-330 330 L-286 296 L-262 300 L-222 252 L-196 256 L-160 206 L-132 210 L-100 150 L-74 140 L-52 96 L-30 70 L-8 24 L12 6 L58 0 L92 12 L118 34 L150 84 L178 96 L210 150 L238 162 L270 214 L300 236 L330 290";
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`${ridge} L330 1200 L-330 1200 Z`} fill={INK} />
      {/* warm rim light where the sun grazes the ridge */}
      <path d={ridge} fill="none" stroke="rgba(255,196,120,.55)" strokeWidth={2.4 / scale} strokeLinejoin="round" />
      {/* person, arms raised */}
      <g fill={INK} stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2 L22 -44 M32 2 L28 -44" strokeWidth="8" fill="none" />
        <rect x="15" y="-84" width="20" height="42" rx="6" stroke="none" />
        <circle cx="25" cy="-95" r="9" stroke="none" />
        <path d="M17 -78 L-6 -112 M33 -78 L56 -112" strokeWidth="6" fill="none" />
        <rect x="44" y="-14" width="15" height="17" rx="5" stroke="none" />
      </g>
      {/* pole and flag */}
      <line x1="80" y1="6" x2="80" y2="-168" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <g className="zf-sunrise__flag">
        <path d="M81.5 -166 C100 -172 118 -158 142 -164 L139 -132 C116 -126 100 -140 81.5 -134 Z" fill={INK} />
      </g>
    </g>
  );
}

function Photo({ className, view, summit }: { className: string; view: string; summit: { x: number; y: number; scale: number } }) {
  return (
    <svg className={className} viewBox={view} preserveAspectRatio="xMidYMid slice" focusable="false">
      <image href="/h2.webp" width={W} height={H} />
      <Summit {...summit} />
    </svg>
  );
}

export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      {/* Wide: the climber stands just under the photo's sun (≈1400, 310). */}
      <Photo className="zf-sunrise__photo zf-sunrise__photo--wide" view={`0 0 ${W} ${H}`} summit={{ x: 1380, y: 590, scale: 1.55 }} />
      {/* Phones: crop centred on the sun side; summit lower so the copy stays clear. */}
      <Photo className="zf-sunrise__photo zf-sunrise__photo--tall" view={`1040 0 620 ${H}`} summit={{ x: 1395, y: 790, scale: 1.1 }} />
      <div className="zf-sunrise__shade" />
    </div>
  );
}
