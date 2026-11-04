import type { Metadata } from "next";
import { getPublicContent } from "@/lib/site";
import { PortfolioGrid } from "@/components/PortfolioGrid";
import { CloseCta } from "@/components/Chrome";
import { PageShell } from "@/components/zf/PageShell";

export const metadata: Metadata = { title: "Portfolio", description: "Case studies by sector and service. Outcomes, not activity reports." };

export default async function PortfolioPage() {
  const content = await getPublicContent();
  const sectors = ["Technology", "Agri", "Lifestyle", "Education", "Wellness", "Startup"];
  const cta: any = content.page("shared", "cta");

  return (
    <PageShell phase="blue-hour" mascotX={69} mascotScale={0.8}>
      <div className="wrap">
        <section className="block" aria-labelledby="pf-h">
          <p className="kicker">Portfolio</p>
          <h1 className="section-title" id="pf-h" style={{ fontSize: "var(--fs-hero)" }}>Outcomes, not activity reports.</h1>
          <p className="lead">Filter by sector and service. Each card opens the full story: challenge, what we did, and results.</p>
          <div className="mt">
            <PortfolioGrid items={content.portfolio} sectors={sectors} />
          </div>
        </section>
        <section className="block" aria-labelledby="trusted-h" style={{ paddingTop: 24 }}>
          <h2 className="section-title" id="trusted-h">Trusted by</h2>
          <div className="logo-wall mt">
            {content.clients.map((c: any) => (
              <div className="logo-cell" key={c.id}>{c.name}</div>
            ))}
          </div>
        </section>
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
