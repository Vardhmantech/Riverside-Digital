/**
 * About hero art: a desert morning. The sun rises behind the dunes while a
 * climber reaches the summit of the tallest sand mountain and plants the
 * flag — a small achievement story. Pure SVG + CSS (see .zf-summit in
 * globals.css); plays once on load, then the flag, rays, birds and clouds
 * keep drifting. Holds still under reduced motion.
 */
export function SummitScene({ className = "" }: { className?: string }) {
  return (
    <div className={`zf-summit ${className}`} aria-hidden="true">
      <svg viewBox="0 0 480 360" focusable="false" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="smSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fbfe0" />
            <stop offset=".55" stopColor="#f6d6a8" />
            <stop offset="1" stopColor="#ffb468" />
          </linearGradient>
          <linearGradient id="smDawn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b2546" />
            <stop offset=".6" stopColor="#7a4a68" />
            <stop offset="1" stopColor="#e07a52" />
          </linearGradient>
          <radialGradient id="smGlow">
            <stop offset="0" stopColor="#fff2c8" stopOpacity=".95" />
            <stop offset=".35" stopColor="#ffd27a" stopOpacity=".55" />
            <stop offset="1" stopColor="#ffb468" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="smPeak" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f2c084" />
            <stop offset="1" stopColor="#d99550" />
          </linearGradient>
        </defs>

        {/* sky: night-blue dawn fades into morning */}
        <rect width="480" height="360" fill="url(#smSky)" />
        <rect className="zf-summit__dawn" width="480" height="360" fill="url(#smDawn)" />

        {/* sun, glow and slow rays */}
        <g className="zf-summit__sun">
          <circle cx="338" cy="128" r="120" fill="url(#smGlow)" />
          <g className="zf-summit__rays">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M338 128 L332 30 L344 30 Z" fill="#fff1c4" opacity=".28" transform={`rotate(${i * 30} 338 128)`} />
            ))}
          </g>
          <circle cx="338" cy="128" r="38" fill="#fff4d2" />
          <circle cx="338" cy="128" r="38" fill="none" stroke="#ffd68a" strokeWidth="6" opacity=".6" />
        </g>

        {/* clouds + birds */}
        <g className="zf-summit__cloud" fill="#fffaf0" opacity=".75">
          <ellipse cx="90" cy="70" rx="38" ry="10" />
          <ellipse cx="112" cy="62" rx="24" ry="10" />
        </g>
        <g className="zf-summit__cloud zf-summit__cloud--slow" fill="#fffaf0" opacity=".55">
          <ellipse cx="410" cy="48" rx="30" ry="8" />
          <ellipse cx="428" cy="42" rx="18" ry="8" />
        </g>
        <g className="zf-summit__birds" fill="none" stroke="#3a2a1e" strokeWidth="1.8" strokeLinecap="round">
          <path d="M40 112 q6 -6 12 0 q6 -6 12 0" />
          <path d="M70 100 q4 -4 8 0 q4 -4 8 0" />
        </g>

        {/* dunes: far range, the summit, the front ridge */}
        <path d="M0 270 Q70 236 150 250 Q250 226 340 244 Q420 232 480 246 L480 360 L0 360 Z" fill="#f4cf9c" />
        <path d="M0 300 Q80 262 132 190 Q156 150 172 128 Q188 150 214 186 Q262 248 352 270 Q420 284 480 276 L480 360 L0 360 Z" fill="url(#smPeak)" />
        <path d="M172 128 Q188 150 214 186 Q262 248 352 270 Q420 284 480 276 L480 300 Q360 292 260 262 Q206 230 172 128 Z" fill="#c4813f" opacity=".45" />
        <path d="M0 322 Q120 296 240 318 Q360 336 480 312 L480 360 L0 360 Z" fill="#cf8a48" />
        <path className="zf-summit__trail" d="M96 300 Q118 260 132 226 Q148 188 166 136" fill="none" stroke="#fff3dc" strokeWidth="1.6" strokeDasharray="2 6" strokeLinecap="round" opacity=".7" />

        {/* sand blowing off the crest */}
        <g className="zf-summit__drift" fill="#fff0d0">
          <circle cx="176" cy="128" r="1.4" />
          <circle cx="182" cy="126" r="1" />
          <circle cx="188" cy="130" r="1.2" />
        </g>

        {/* the climber + flag on the summit (feet at the peak) */}
        <g transform="translate(172 129) scale(1.5)">
          <g className="zf-summit__climber">
            <g fill="none" stroke="#2a1d14" strokeLinecap="round" strokeLinejoin="round">
              <path d="M-5 0 L-1 -13 L4 0" strokeWidth="3.4" />
              <path d="M-1 -13 L0 -26" strokeWidth="4.4" />
              <path d="M0 -24 L-7 -16" strokeWidth="3" />
              <g className="zf-summit__arm">
                <path d="M0 -24 L8 -31" strokeWidth="3" />
              </g>
            </g>
            <circle cx="1" cy="-31.5" r="4.4" fill="#2a1d14" />
            <path d="M-3 -29 Q-9 -24 -8 -16" fill="none" stroke="#e8a24c" strokeWidth="2.4" strokeLinecap="round" />
          </g>

          <g className="zf-summit__pole">
            <line x1="10" y1="2" x2="10" y2="-50" stroke="#3a2a1e" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="10" cy="-51" r="2" fill="#ffd27a" />
            <g className="zf-summit__flag">
              <path d="M11 -49 L36 -45 L32 -40 L36 -35 L11 -36 Z" fill="#e8a24c" />
              <path d="M11 -45 L33 -42" stroke="#fff4d2" strokeWidth="1.4" />
            </g>
          </g>

          <g className="zf-summit__puff" fill="#fff0d0">
            <circle cx="4" cy="1" r="3" />
            <circle cx="14" cy="0" r="2.6" />
            <circle cx="9" cy="-2" r="2" />
          </g>

          <g className="zf-summit__burst" fill="#fff4d2">
            {[[-14, -58], [38, -60], [46, -30], [-20, -38], [22, -70]].map(([x, y], i) => (
              <path key={i} style={{ animationDelay: `${3.1 + i * 0.12}s` }} d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
