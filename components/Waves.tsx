export function WaveDivider({
  top = "#F8F9FA",
  bottom = "#061A3A",
  flip = false,
}: {
  top?: string;
  bottom?: string;
  flip?: boolean;
}) {
  // Static wave shape — no animation per guidelines (dividers stay still).
  return (
    <div aria-hidden="true" style={{ background: top, lineHeight: 0 }}>
      <svg
        className="wave-divider"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        style={flip ? { transform: "scaleY(-1)" } : undefined}
      >
        <path
          d="M0 32 C 180 6, 360 58, 540 32 S 900 6, 1080 32 S 1320 54, 1440 26 L1440 64 L0 64Z"
          fill={bottom}
          opacity={0.55}
        />
        <path
          d="M0 44 C 200 20, 380 62, 600 42 S 960 18, 1160 44 S 1340 58, 1440 40 L1440 64 L0 64Z"
          fill={bottom}
        />
      </svg>
    </div>
  );
}

export function HeroWaves() {
  // Subtle 2D drift only — transform + opacity, respects reduced motion via CSS.
  return (
    <svg className="hero-waves" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path
        className="w1"
        d="M0 60 C 180 10, 360 110, 540 60 S 900 10, 1080 60 S 1320 100, 1440 50 L1440 120 L0 120Z"
        fill="#0B3C7A"
        opacity={0.55}
      />
      <path
        className="w2"
        d="M0 82 C 200 38, 380 118, 600 80 S 960 34, 1160 82 S 1340 108, 1440 74 L1440 120 L0 120Z"
        fill="#38B6FF"
        opacity={0.75}
      />
      <path
        className="w3"
        d="M0 102 C 220 72, 420 122, 660 100 S 1020 72, 1220 102 S 1380 114, 1440 96 L1440 120 L0 120Z"
        fill="#F8F9FA"
      />
    </svg>
  );
}

export function WaveDraw() {
  return (
    <svg className="wave-draw" viewBox="0 0 420 22" aria-hidden="true">
      <path d="M4 12 C 70 4, 130 20, 210 12 S 340 4, 416 12" />
    </svg>
  );
}
