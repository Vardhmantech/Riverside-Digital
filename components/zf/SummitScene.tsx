/**
 * About page backdrop: a full-bleed desert morning painted into the page
 * background. Dawn fades to morning as the sun rises behind the dunes; a
 * climber reaches the top of the tallest sand mountain and plants a flag,
 * then the flag, rays, birds and clouds keep drifting. Pure SVG + CSS
 * (.zf-sunrise in globals.css); final frame is the base style, so reduced
 * motion shows the finished scene. Rendered by PageShell's `backdrop` slot.
 */
export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <div className="zf-sunrise__sky" />
      <div className="zf-sunrise__dawn" />

      <div className="zf-sunrise__sun">
        <span className="zf-sunrise__glow" />
        <span className="zf-sunrise__rays" />
        <span className="zf-sunrise__disc" />
      </div>

      <svg className="zf-sunrise__clouds" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMin slice" focusable="false">
        <g className="zf-sunrise__cloud" fill="#fffaf0" opacity=".7">
          <ellipse cx="300" cy="120" rx="120" ry="22" />
          <ellipse cx="370" cy="104" rx="70" ry="24" />
        </g>
        <g className="zf-sunrise__cloud zf-sunrise__cloud--slow" fill="#fffaf0" opacity=".5">
          <ellipse cx="1180" cy="80" rx="96" ry="16" />
          <ellipse cx="1236" cy="68" rx="52" ry="18" />
        </g>
      </svg>

      <svg className="zf-sunrise__birds" viewBox="0 0 80 30" focusable="false">
        <g fill="none" stroke="#3a2a1e" strokeWidth="2" strokeLinecap="round">
          <path d="M4 18 q6 -6 12 0 q6 -6 12 0" />
          <path d="M40 8 q4 -4 8 0 q4 -4 8 0" />
        </g>
      </svg>

      {/* far dune range */}
      <svg className="zf-sunrise__far" viewBox="0 0 1600 300" preserveAspectRatio="none" focusable="false">
        <path d="M0 120 Q200 50 420 92 Q700 30 980 86 Q1260 40 1600 96 L1600 300 L0 300 Z" fill="#f2cd98" />
        <path d="M0 190 Q260 120 520 170 Q820 110 1120 160 Q1380 130 1600 168 L1600 300 L0 300 Z" fill="#eab878" opacity=".9" />
      </svg>

      {/* the summit, the climber and the flag */}
      <svg className="zf-sunrise__summit" viewBox="0 0 900 520" preserveAspectRatio="xMidYMax meet" focusable="false">
        <defs>
          <linearGradient id="srPeak" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f3c287" />
            <stop offset="1" stopColor="#d48f4c" />
          </linearGradient>
        </defs>
        <path d="M0 520 Q160 470 300 340 Q420 230 520 120 Q600 210 700 300 Q800 380 900 420 L900 520 Z" fill="url(#srPeak)" />
        <path d="M520 120 Q600 210 700 300 Q800 380 900 420 L900 470 Q760 420 660 330 Q570 240 520 120 Z" fill="#b8763a" opacity=".45" />
        <path className="zf-sunrise__trail" d="M250 400 Q330 330 400 260 Q460 200 512 132" fill="none" stroke="#fff3dc" strokeWidth="3" strokeDasharray="3 12" strokeLinecap="round" opacity=".75" />
        <g className="zf-sunrise__drift" fill="#fff0d0">
          <circle cx="526" cy="122" r="3" />
          <circle cx="536" cy="118" r="2.2" />
          <circle cx="546" cy="124" r="2.6" />
        </g>

        <g transform="translate(520 121) scale(2.1)">
          <g className="zf-sunrise__climber">
            <g fill="none" stroke="#2a1d14" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-5 0 L-1 -13 L4 0" strokeWidth="3.4" />
              <path d="M-1 -13 L0 -26" strokeWidth="4.4" />
              <path d="M0 -24 L-7 -16" strokeWidth="3" />
              <g className="zf-sunrise__arm">
                <path d="M0 -24 L8 -31" strokeWidth="3" />
              </g>
            </g>
            <circle cx="1" cy="-31.5" r="4.4" fill="#2a1d14" />
            <path d="M-3 -29 Q-9 -24 -8 -16" fill="none" stroke="#e8a24c" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <g className="zf-sunrise__pole">
            <line x1="10" y1="2" x2="10" y2="-50" stroke="#3a2a1e" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="10" cy="-51" r="2" fill="#ffd27a" />
            <g className="zf-sunrise__flag">
              <path d="M11 -49 L36 -45 L32 -40 L36 -35 L11 -36 Z" fill="#e8a24c" />
              <path d="M11 -45 L33 -42" stroke="#fff4d2" strokeWidth="1.4" />
            </g>
          </g>
          <g className="zf-sunrise__puff" fill="#fff0d0">
            <circle cx="4" cy="1" r="3" />
            <circle cx="14" cy="0" r="2.6" />
            <circle cx="9" cy="-2" r="2" />
          </g>
          <g className="zf-sunrise__burst" fill="#fff4d2">
            {[[-14, -58], [38, -60], [46, -30], [-20, -38], [22, -70]].map(([x, y], i) => (
              <path
                key={i}
                style={{ animationDelay: `${3.1 + i * 0.12}s` }}
                d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`}
              />
            ))}
          </g>
        </g>
      </svg>

      {/* front ridge */}
      <svg className="zf-sunrise__front" viewBox="0 0 1600 200" preserveAspectRatio="none" focusable="false">
        <path d="M0 90 Q300 40 640 84 Q980 124 1300 70 Q1460 48 1600 64 L1600 200 L0 200 Z" fill="#cf8a48" />
      </svg>

      {/* readability shade for the copy on the left */}
      <div className="zf-sunrise__shade" />
    </div>
  );
}
