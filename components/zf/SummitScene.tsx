/**
 * About page backdrop: the client's desert-morning photograph — river, dunes
 * and a flag-bearer on the crest against the sun (about-desert-flag.webp).
 * Wide screens show the whole frame. Phones crop to the flag-bearer and
 * extend the sky upward (soft gradient feathered into the photo) so the
 * copy can sit at the top with the figure clear below it.
 * Desktop: the zebrafant walks via PageShell's mascot layer; phones draw it
 * on the far river bank inside the photo so it stays grounded.
 */
const W = 1672;
const H = 941;
const SRC = "/about-desert-flag.webp";
const LIFT = 420; // phones: sky added above the photo

export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <svg className="zf-sunrise__photo zf-sunrise__photo--wide" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
        <image href={SRC} width={W} height={H} />
      </svg>
      <svg className="zf-sunrise__photo zf-sunrise__photo--tall" viewBox={`1100 ${-LIFT} 520 ${H + LIFT}`} preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id="zfSkyUp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f4d78" />
            <stop offset=".7" stopColor="#8299b3" />
            <stop offset="1" stopColor="#b9b6b2" />
          </linearGradient>
          <linearGradient id="zfSkyFeather" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9b6b2" stopOpacity="1" />
            <stop offset="1" stopColor="#b9b6b2" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="1000" y={-LIFT} width="720" height={LIFT + 2} fill="url(#zfSkyUp)" />
        <image href={SRC} width={W} height={H} />
        <rect x="1000" y="0" width="720" height="90" fill="url(#zfSkyFeather)" />
        {/* Phones: the zebrafant stands on the far river bank, anchored to the
            photo's ground so it never floats at other phone heights. */}
        <g className="zf-sunrise__zebra">
          <ellipse cx="1228" cy="690" rx="52" ry="5" fill="rgba(70,35,12,.35)" />
          <image href="/zebrafant.webp" x="1166" y="620" width="125" height="70.4" />
        </g>
      </svg>
      <div className="zf-sunrise__shade" />
    </div>
  );
}
