/**
 * About page backdrop: the client's desert-morning photograph — river, dunes
 * and a flag-bearer on the crest against the sun (about-desert-flag.webp).
 * Wide screens show the whole frame; phones crop to the flag-bearer's side.
 * The zebrafant walks in front via PageShell's mascot layer.
 */
const W = 1672;
const H = 941;
const SRC = "/about-desert-flag.webp";

function Photo({ className, view }: { className: string; view: string }) {
  return (
    <svg className={className} viewBox={view} preserveAspectRatio="xMidYMid slice" focusable="false">
      <image href={SRC} width={W} height={H} />
    </svg>
  );
}

export function SummitScene() {
  return (
    <div className="zf-sunrise" aria-hidden="true">
      <Photo className="zf-sunrise__photo zf-sunrise__photo--wide" view={`0 0 ${W} ${H}`} />
      {/* Phones: crop centred on the flag-bearer (≈ x 1370–1555). */}
      <Photo className="zf-sunrise__photo zf-sunrise__photo--tall" view={`1100 0 520 ${H}`} />
      <div className="zf-sunrise__shade" />
    </div>
  );
}
