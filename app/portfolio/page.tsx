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
          <h1 className="section-title" id="pf-h">Outcomes, not activity reports.</h1>
          <p className="lead">
            A story for each sector we work in. Every card carries a real
            number — what actually changed — and opens into the full case study:
            the challenge as we found it, what we did about it, and the results.
          </p>
        </section>
      </div>

      <div className="band-mist">
        <div className="wrap">
          <section className="block" id="work" aria-labelledby="grid-h" style={{ paddingTop: 48 }}>
            <p className="kicker">01 · Selected work</p>
            <h2 className="section-title" id="grid-h">Filter by sector or service.</h2>
            <p className="lead">
              Every engagement below started the same way: one clear positioning
              call, then a system that carries it — social, automation, brand —
              until the numbers moved.
            </p>
            <div className="mt">
              <PortfolioGrid items={content.portfolio} sectors={sectors} />
            </div>
          </section>

          <section className="block" id="how-to-read" aria-labelledby="read-h" style={{ paddingTop: 24 }}>
            <p className="kicker">02 · How to read a case study</p>
            <h2 className="section-title" id="read-h">Three parts, in order.</h2>
            <p className="lead">
              Each story is built the same way, so you can compare engagements
              fairly — what we walked into, what we actually did, and what the
              client could measure afterwards.
            </p>
            <div className="steps mt">
              <div className="step">
                <span className="n" aria-hidden="true">1</span>
                <div>
                  <strong>Challenge</strong>
                  <p>The situation as we found it — unvarnished, in the client's own words before we changed anything.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">2</span>
                <div>
                  <strong>What we did</strong>
                  <p>The specific moves: positioning, content systems, automations, and the cadence we ran them on.</p>
                </div>
              </div>
              <div className="step">
                <span className="n" aria-hidden="true">3</span>
                <div>
                  <strong>Results</strong>
                  <p>Outcomes tied to the metric at the top of every card. Not posts shipped — what changed for customers.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="block" id="trusted" aria-labelledby="trusted-h" style={{ paddingTop: 24 }}>
            <p className="kicker">03 · Trusted by</p>
            <h2 className="section-title" id="trusted-h">Quiet, long partnerships.</h2>
            <p className="lead">
              The names below round out the case studies above — every client
              with a live story is written up in full, challenge to results.
            </p>
            <div className="logo-wall mt">
              {content.clients.map((c: any) => (
                <div className="logo-cell" key={c.id}>{c.name}</div>
              ))}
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
