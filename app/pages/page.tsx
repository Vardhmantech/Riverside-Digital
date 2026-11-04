import type { Metadata } from "next";
import { PageShell } from "@/components/zf/PageShell";
import { getPublicContent } from "@/lib/site";

export const metadata: Metadata = { title: "Page index" };

const site: [string, string][] = [
  ["/", "Home — the five-slide cinematic deck: Home, About, Services, AI Audit, Contact"],
  ["/about", "About the agency — story, principles and process"],
  ["/services", "Services — social media, AI automation and brand marketing"],
  ["/portfolio", "Portfolio — selected work and results"],
  ["/audit", "Free AI marketing audit — five scores in about a minute"],
  ["/contact", "Contact — start a project"],
  ["/privacy", "Privacy policy"],
  ["/terms", "Terms of service"],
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
  return (
    <PageShell phase="dusk" mascotX={74} mascotScale={0.78} className="zf-page--reading">
      <div className="wrap">
        <section className="block reading" aria-labelledby="ix-h">
          <p className="kicker">Index</p>
          <h1 className="section-title" id="ix-h">Every page on this site.</h1>
          <p>A map of everything built so far. Public pages first, admin tools below.</p>
          <h3>Site</h3>
          <ul>
            {site.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{href}</a> — {label}
              </li>
            ))}
          </ul>
          <h3>Case studies</h3>
          <ul>
            {work.length === 0 ? (
              <li>No projects published yet — add them in /admin/portfolio.</li>
            ) : (
              work.map(([href, label]) => (
                <li key={href}>
                  <a href={href}>{href}</a> — {label}
                </li>
              ))
            )}
          </ul>
          <h3>Admin</h3>
          <ul>
            {admin.map(([href, label]) => (
              <li key={href}>
                <a href={href}>{href}</a> — {label}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}
