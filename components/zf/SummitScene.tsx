/**
 * About page backdrop: the client's desert-sunset photograph, a zebrafant
 * balancing on a golden ball on the dune crest (about-zebra-sunset.webp).
 *
 * - Wide screens: the whole frame. River and sun sit behind the copy on the
 *   left; the zebrafant stands clear on the right.
 * - Portrait tablets / phones: the frame is cropped around the zebrafant and
 *   sky is added above it (gradient feathered into the photo), so the copy
 *   sits at the top and the zebrafant stands below it.
 *   The crop keeps the zebrafant (x 985-1600, y 140-655) between the copy and
 *   the bottom edge on phones from 360x740 down to 375x667.
 */
const W = 1671;
const H = 941;
const SRC = "/about-zebra-sunset.webp";

function TallScene({ id, x, w, lift, className }: { id: string; x: number; w: number; lift: number; className: string }) {
  return (
    <svg className={`zf-sunrise__photo ${className}`} viewBox={`${x} ${-lift} ${w} ${H + lift}`} preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <linearGradient id={`${id}Up`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f3a63" />
          <stop offset=".65" stopColor="#4f6f93" />
          <stop offset="1" stopColor="#7c93a8" />
        </linearGradient>
        <linearGradient id={`${id}Feather`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c93a8" stopOpacity="1" />
          <stop offset="1" stopColor="#7c93a8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={x - 100} y={-lift} width={w + 200} height={lift + 2} fill={`url(#${id}Up)`} />
      <image href={SRC} width={W} height={H} />
      <rect x={x - 100} y="0" width={w + 200} height="110" fill={`url(#${id}Feather)`} />
    </svg>
  );
}

export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <svg className="zf-sunrise__photo zf-sunrise__photo--wide" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false">
        <image href={SRC} width={W} height={H} />
      </svg>
      <TallScene id="zfSkyMid" className="zf-sunrise__photo--mid" x={560} w={1111} lift={900} />
      <TallScene id="zfSkyTall" className="zf-sunrise__photo--tall" x={960} w={680} lift={845} />
      <div className="zf-sunrise__shade" />
    </div>
  );
}
