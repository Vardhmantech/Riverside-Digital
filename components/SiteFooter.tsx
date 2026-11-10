import { Logo } from "./Logo";

export function SiteFooter({
  tagline,
  email,
  socials,
  legal,
}: {
  tagline: string;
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
          <p className="zf-footer__meta">
            <a href={`mailto:${email}`}>{email}</a>
            <br />
            Remote-first, built worldwide.
          </p>
        </div>

        <div className="zf-footer__col">
          <h2>Visit</h2>
          <a href="/">Home</a>
          <a href="/about" data-zf-page>About</a>
          <a href="/services" data-zf-page>Services</a>
          <a href="/portfolio" data-zf-page>Work</a>
          <a href="/audit" data-zf-page>AI Audit</a>
          <a href="/contact" data-zf-page>Contact</a>
        </div>

        <div className="zf-footer__col">
          <h2>More</h2>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/pages">Site map</a>
        </div>

        <div className="zf-footer__col">
          <h2>Follow</h2>
          {socials?.map((s) => (
            <a key={s.label} href={s.href} rel="noopener noreferrer">
              {s.label}
            </a>
          ))}
        </div>
      </div>

      <div className="zf-footer__fine">
        <span>{legal}</span>
        <span>Creating waves, not noise.</span>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
