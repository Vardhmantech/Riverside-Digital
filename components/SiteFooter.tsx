import { Logo } from "./Logo";

export function SiteFooter({
  tagline,
  mission,
  email,
  socials,
  legal,
}: {
  tagline: string;
  mission?: string;
  email: string;
  socials: { label: string; href: string }[];
  legal: string;
}) {
  return (
    <footer className="zf-footer site-chrome">
      <div className="zf-footer__stripe" aria-hidden="true" />
      <div className="zf-footer__inner">
        <div className="zf-footer__brand">
          <a href="/" className="zf-brand" aria-label="Riverside Digital home">
            <Logo size={38} />
            <span className="zf-brand__name">Riverside Digital</span>
          </a>
          <p className="zf-footer__tagline">{tagline}</p>
          {mission ? <p className="zf-footer__mission">{mission}</p> : null}
          <p className="zf-footer__hello">
            <span>Say hello:</span> <a href={`mailto:${email}`}>{email}</a>
          </p>
        </div>

        <div className="zf-footer__col">
          <h2>Explore</h2>
          <a href="/">Home</a>
          <a href="/about" data-zf-page>About</a>
          <a href="/services" data-zf-page>Services</a>
          <a href="/portfolio" data-zf-page>Work</a>
          <a href="/audit" data-zf-page>AI Audit</a>
          <a href="/contact" data-zf-page>Contact</a>
        </div>

        <div className="zf-footer__col">
          <h2>The essentials</h2>
          <a href="/privacy">Privacy Policy</a>
          <a href="/terms">Terms of Service</a>
        </div>

        <div className="zf-footer__col">
          <h2>Follow the current</h2>
          {socials?.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="zf-footer__fine">
        <span>{legal}</span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
