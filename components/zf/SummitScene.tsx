/**
 * About page backdrop: a bright desert morning, photographed like every other
 * section (h2.webp, the same golden desert the About deck slide uses). The only
 * drawn element is the hazy summit with its standing figure and waving flag;
 * the zebrafant walks the near dunes via PageShell's mascot layer.
 * Reduced motion: only the flag animates, and globals.css stills it.
 */
export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <img className="zf-sunrise__photo" src="/h2.webp" alt="" />

      {/* the summit, its standing figure and the flag */}
      <svg className="zf-sunrise__summit" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax meet" focusable="false">
        <path d="M0 300 L58 276 L104 250 L142 232 L176 198 L206 186 L232 152 L254 138 L272 104 L288 88 L300 70 L314 92 L332 100 L352 130 L378 142 L402 168 L438 188 L470 212 L512 240 L552 262 L600 300 Z" fill="#a3968b" />
        <path d="M300 70 L314 92 L332 100 L352 130 L378 142 L402 168 L438 188 L470 212 L512 240 L552 262 L600 300 L430 300 L380 220 L330 140 Z" fill="#8a7d74" opacity=".55" />
        <path d="M282 96 L300 70 L318 96 L306 92 L300 100 L292 92 Z" fill="#f4ede2" opacity=".35" />
        <g transform="translate(300 71) scale(2.4)">
          <g fill="#1b1420">
            <rect x="-2.2" y="-15" width="4.4" height="9" rx="2" />
            <circle cx="0" cy="-18" r="2.6" />
            <path d="M-1.8 -6 L-3 0 M1.8 -6 L3 0" stroke="#1b1420" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M2 -13 L6.5 -17" stroke="#1b1420" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          <line x1="7" y1="1" x2="7" y2="-32" stroke="#1b1420" strokeWidth="1.4" strokeLinecap="round" />
          <g className="zf-sunrise__flag">
            <path d="M7.6 -31.5 L24 -28.5 L21.5 -25 L24 -21.5 L7.6 -22.5 Z" fill="#e8a24c" />
          </g>
        </g>
      </svg>

      {/* Near dune cut from the photo's own smooth sand: hides the river band. */}
      <div className="zf-sunrise__foredune" />
      <div className="zf-sunrise__haze" />
      <div className="zf-sunrise__shade" />
    </div>
  );
}
