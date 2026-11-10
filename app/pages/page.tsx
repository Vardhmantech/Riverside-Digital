import type { Metadata } from "next";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";
import { getPublicContent } from "@/lib/site";

export const metadata: Metadata = { title: "Page index" };

const site: [string, string][] = [
  ["/", "Home — the five-slide cinematic deck: Home, About, Services, AI Audit, Contact"],
  ["/about", "About the agency — vision, principles and the working cadence"],
  ["/services", "Services — social media, AI automation and brand marketing"],
  ["/portfolio", "Portfolio — selected work and results"],
  ["/audit", "Free AI marketing audit — five scores in about a minute"],
  ["/contact", "Contact — start a project, reply within one business day"],
  ["/privacy", "Privacy policy — what is stored and for how long"],
  ["/terms", "Terms of service — plain terms for a calm engagement"],
  ["/pages", "This page — index of every route"],
];

const admin: [string, string][] = [
  ["/admin", "Admin dashboard"],
  ["/admin/login", "Admin login"],
  ["/admin/pages", "Edit page content — headlines, body copy, CTAs"],
  ["/admin/services", "Manage services"],
  ["/admin/portfolio", "Manage portfolio projects"],
  ["/admin/clients", "Manage client logos"],
  ["/admin/leads", "View contact leads"],
  ["/admin/audit", "View audit submissions"],
  ["/admin/media", "Media library"],
  ["/admin/settings", "Site settings"],
];

export default async function PageIndex() {
  const content = await getPublicContent();
  const work: [string, string][] = content.allPortfolio.map((p) => [
    `/portfolio/${p.slug}`,
    `${p.client} — ${p.sector} case study`,
  ]);
  const cta: any = content.page("shared", "cta");

  return (
    <PageShell phase="dusk" mascotX={74} mascotScale={0.78}>
      <div className="wrap">
        <section className="block" aria-labelledby="ix-h">
          <p className="kicker">Index</p>
          <h1 className="section-title" id="ix-h">Every page on this site.</h1>
          <p className="lead">
            A map of everything built so far — the public site first, then the
            tools behind it. Every public page below follows the same design:
            the desert at its own hour of day, and the same quiet structure.
          </p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="site" aria-labelledby="sp-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · Site</p>
            <h2 className="section-title" id="sp-h">The public pages.</h2>
            <div className="card mt">
              <ul>
                {site.map(([href, label]) => (
                  <li key={href}>
                    <a href={href}>{href}</a> — {label}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="block" id="cases" aria-labelledby="cs-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · Case studies</p>
            <h2 className="section-title" id="cs-h">Every live write-up.</h2>
            <div className="card mt">
              {work.length === 0 ? (
                <p>No projects published yet — add them in /admin/portfolio.</p>
              ) : (
                <ul>
                  {work.map(([href, label]) => (
                    <li key={href}>
                      <a href={href}>{href}</a> — {label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="block" id="admin-index" aria-labelledby="ad-h" style={{ paddingTop: 24 }}>
            <p className="kicker">03 · Admin</p>
            <h2 className="section-title" id="ad-h">The room behind the site.</h2>
            <div className="card mt">
              <ul>
                {admin.map(([href, label]) => (
                  <li key={href}>
                    <a href={href}>{href}</a> — {label}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>

      <CloseCta
        kicker={cta?.kicker || "Start"}
        headline={cta?.headline || "Let's build the engine."}
        body={cta?.body || "A short call, a clear plan, and a start date within two weeks."}
        primaryLabel={cta?.buttonLabel || "Start a project"}
        primaryHref={cta?.buttonLink || "/contact"}
        secondaryLabel={cta?.secondaryLabel || "Or run the audit first"}
        secondaryHref={cta?.secondaryLink || "/audit"}
      />
    </PageShell>
  );
}
