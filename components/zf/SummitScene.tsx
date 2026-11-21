/**
 * About page backdrop, in the same cinematic dusk-to-dawn palette as the
 * other pages. Depth reads front to back: dark near dunes (where the
 * zebrafant walks, large and close), darker mid hills, a warm horizon haze,
 * and a hazy far range whose tallest peak carries a small figure standing by
 * a planted flag that waves. The sun rises slowly behind the far range.
 * Pure SVG + CSS (.zf-sunrise in globals.css); reduced motion shows the
 * final frame. Rendered by PageShell's `backdrop` slot.
 */
export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <div className="zf-sunrise__sky" />
      <div className="zf-sunrise__stars" />

      <div className="zf-sunrise__sun">
        <span className="zf-sunrise__glow" />
        <span className="zf-sunrise__disc" />
      </div>

      {/* far range — hazy, light, low contrast */}
      <svg className="zf-sunrise__far" viewBox="0 0 1600 300" preserveAspectRatio="none" focusable="false">
        <path d="M0 210 L120 150 L210 182 L330 112 L430 170 L540 128 L640 176 L760 120 L880 168 L1000 140 L1120 190 L1260 132 L1380 176 L1500 146 L1600 170 L1600 300 L0 300 Z" fill="#6f5a78" />
      </svg>

      {/* the summit, its standing figure and the flag */}
      <svg className="zf-sunrise__summit" viewBox="0 0 600 300" preserveAspectRatio="xMidYMax meet" focusable="false">
        <path d="M0 300 L120 222 L210 164 L262 122 L300 70 L336 118 L392 154 L470 206 L540 252 L600 300 Z" fill="#5e4b69" />
        <path d="M300 70 L336 118 L392 154 L470 206 L540 252 L600 300 L430 300 L380 220 L330 140 Z" fill="#4c3c58" opacity=".7" />
        <path d="M282 96 L300 70 L318 96 L306 92 L300 100 L292 92 Z" fill="#cdbcc9" opacity=".55" />
        <g transform="translate(300 71) scale(1.5)">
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

      <div className="zf-sunrise__haze" />

      {/* mid hills */}
      <svg className="zf-sunrise__mid" viewBox="0 0 1600 300" preserveAspectRatio="none" focusable="false">
        <path d="M0 150 Q160 96 340 132 Q520 168 700 118 Q900 66 1100 124 Q1300 170 1460 118 Q1540 96 1600 110 L1600 300 L0 300 Z" fill="#33253a" />
      </svg>

      {/* near dunes — the zebrafant walks here, close to us */}
      <svg className="zf-sunrise__near" viewBox="0 0 1600 200" preserveAspectRatio="none" focusable="false">
        <path d="M0 70 Q260 26 560 58 Q880 92 1180 44 Q1420 12 1600 40 L1600 200 L0 200 Z" fill="#21171a" />
        <path d="M0 70 Q260 26 560 58 Q880 92 1180 44 Q1420 12 1600 40" fill="none" stroke="rgba(232,162,76,.35)" strokeWidth="2" />
      </svg>

      <svg className="zf-sunrise__birds" viewBox="0 0 80 30" focusable="false">
        <g fill="none" stroke="#2a1d26" strokeWidth="2" strokeLinecap="round">
          <path d="M4 18 q6 -6 12 0 q6 -6 12 0" />
          <path d="M40 8 q4 -4 8 0 q4 -4 8 0" />
        </g>
      </svg>

      <div className="zf-sunrise__shade" />
    </div>
  );
}
